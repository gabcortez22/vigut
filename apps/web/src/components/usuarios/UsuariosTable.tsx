"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ROLES, type RoleName } from "@vigut/shared";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { setUserRoles, setUserActive } from "@/lib/actions/usuarios";

const ROLE_LABELS: Record<RoleName, string> = {
  admin: "Admin",
  ventas: "Ventas",
  despacho: "Despacho",
  cobranza: "Cobranza",
  repartidor: "Repartidor",
};

type UserRow = { id: string; name: string; email: string; active: boolean; roles: RoleName[] };

export function UsuariosTable({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  const [rows, setRows] = useState(users);
  const [, startTransition] = useTransition();

  function toggleRole(userId: string, currentRoles: RoleName[], role: RoleName, checked: boolean) {
    const updated = checked ? [...currentRoles, role] : currentRoles.filter((r) => r !== role);
    setRows((prev) => prev.map((u) => (u.id === userId ? { ...u, roles: updated } : u)));

    startTransition(async () => {
      const result = await setUserRoles(userId, updated);
      if (result.error) toast.error(result.error);
    });
  }

  function toggleActive(userId: string, active: boolean) {
    setRows((prev) => prev.map((u) => (u.id === userId ? { ...u, active } : u)));
    startTransition(async () => {
      const result = await setUserActive(userId, active);
      if (result.error) toast.error(result.error);
    });
  }

  return (
    <div className="overflow-hidden rounded-md border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="p-3 text-left font-medium">Usuario</th>
            {ROLES.map((role) => (
              <th key={role} className="p-3 text-center font-medium">
                {ROLE_LABELS[role]}
              </th>
            ))}
            <th className="p-3 text-center font-medium">Activo</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((u) => (
            <tr key={u.id} className="border-t border-border">
              <td className="p-3">
                <div className="font-medium">{u.name}</div>
                <div className="text-xs text-muted-foreground">{u.email}</div>
              </td>
              {ROLES.map((role) => (
                <td key={role} className="p-3 text-center">
                  <Checkbox
                    checked={u.roles.includes(role)}
                    onCheckedChange={(checked) => toggleRole(u.id, u.roles, role, Boolean(checked))}
                  />
                </td>
              ))}
              <td className="p-3 text-center">
                <Switch
                  checked={u.active}
                  disabled={u.id === currentUserId}
                  onCheckedChange={(checked) => toggleActive(u.id, checked)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
