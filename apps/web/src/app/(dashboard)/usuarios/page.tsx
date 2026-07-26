import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import type { RoleName } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";
import { InviteUserForm } from "@/components/usuarios/InviteUserForm";
import { UsuariosTable } from "@/components/usuarios/UsuariosTable";

export default async function UsuariosPage() {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "admin")) redirect("/");

  const users = await prisma.user.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Usuarios</h1>
        <p className="text-sm text-muted-foreground">
          Un usuario puede tener varios roles a la vez. Los usuarios nuevos aparecen aquí después de aceptar la
          invitación e iniciar sesión por primera vez.
        </p>
      </div>
      <InviteUserForm />
      <UsuariosTable
        currentUserId={user.id}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          active: u.active,
          roles: u.roles.map((r) => r.role.name as RoleName),
        }))}
      />
    </div>
  );
}
