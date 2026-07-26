"use server";

import { revalidatePath } from "next/cache";
import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@vigut/db";
import { ROLES, type ApiResponse, type RoleName } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";
import { logAction } from "@/lib/audit";

export async function inviteUser(email: string): Promise<ApiResponse<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "admin")) {
    return { error: "Solo un admin puede invitar usuarios" };
  }
  if (!email.includes("@")) {
    return { error: "Email inválido" };
  }

  try {
    const clerk = await clerkClient();
    await clerk.invitations.createInvitation({
      emailAddress: email,
      redirectUrl: process.env.NEXT_PUBLIC_APP_URL
        ? `${process.env.NEXT_PUBLIC_APP_URL}/login`
        : undefined,
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "No se pudo enviar la invitación" };
  }

  await logAction(user.id, "usuario.invitado", "invitation", email);
  return { data: { ok: true } };
}

export async function setUserRoles(userId: string, roles: RoleName[]): Promise<ApiResponse<{ ok: true }>> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasRole(currentUser, "admin")) {
    return { error: "Solo un admin puede cambiar roles" };
  }

  const validRoles = roles.filter((r) => (ROLES as readonly string[]).includes(r));
  const roleRows = await prisma.role.findMany({ where: { name: { in: validRoles } } });

  await prisma.$transaction([
    prisma.userRole.deleteMany({ where: { userId } }),
    prisma.userRole.createMany({
      data: roleRows.map((role) => ({ userId, roleId: role.id })),
    }),
  ]);

  await logAction(currentUser.id, "usuario.roles_actualizados", "user", userId, { roles: validRoles });
  revalidatePath("/usuarios");

  return { data: { ok: true } };
}

export async function setUserActive(userId: string, active: boolean): Promise<ApiResponse<{ ok: true }>> {
  const currentUser = await getCurrentUser();
  if (!currentUser || !hasRole(currentUser, "admin")) {
    return { error: "Solo un admin puede activar/desactivar usuarios" };
  }

  await prisma.user.update({ where: { id: userId }, data: { active } });
  await logAction(currentUser.id, active ? "usuario.activado" : "usuario.desactivado", "user", userId);
  revalidatePath("/usuarios");

  return { data: { ok: true } };
}
