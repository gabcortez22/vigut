import { UserButton } from "@clerk/nextjs";
import { Badge } from "@/components/ui/badge";
import type { CurrentUser } from "@/lib/permissions";

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  ventas: "Ventas",
  despacho: "Despacho",
  cobranza: "Cobranza",
  repartidor: "Repartidor",
};

export function Header({ user }: { user: CurrentUser }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <div>
        <p className="text-sm font-medium text-foreground">{user.name}</p>
        <div className="mt-0.5 flex gap-1">
          {user.roles.map((r) => (
            <Badge key={r} variant="secondary" className="text-[10px]">
              {ROLE_LABELS[r] ?? r}
            </Badge>
          ))}
        </div>
      </div>
      <UserButton afterSignOutUrl="/login" />
    </header>
  );
}
