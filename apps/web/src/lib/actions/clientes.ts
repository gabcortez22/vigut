"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@vigut/db";
import { createClientSchema, type ApiResponse, type CreateClientInput } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, hasRole } from "@/lib/permissions";
import { logAction } from "@/lib/audit";

export async function createClient(input: CreateClientInput): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "clientes")) {
    return { error: "No tienes permiso para crear clientes" };
  }

  const parsed = createClientSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  // Un vendedor que crea un cliente queda automaticamente como su dueño.
  const sellerId = hasRole(user, "admin") ? parsed.data.sellerId ?? user.id : user.id;

  const client = await prisma.client.create({
    data: { ...parsed.data, sellerId },
  });

  await logAction(user.id, "cliente.creado", "client", client.id);
  revalidatePath("/clientes");

  return { data: { id: client.id } };
}

export async function updateClient(
  id: string,
  input: CreateClientInput
): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "clientes")) {
    return { error: "No tienes permiso para editar clientes" };
  }

  const existing = await prisma.client.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return { error: "Cliente no encontrado" };
  }
  if (hasRole(user, "ventas") && !hasRole(user, "admin") && existing.sellerId !== user.id) {
    return { error: "Este cliente pertenece a otro vendedor" };
  }

  const parsed = createClientSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  await prisma.client.update({ where: { id }, data: parsed.data });
  await logAction(user.id, "cliente.editado", "client", id);
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);

  return { data: { id } };
}
