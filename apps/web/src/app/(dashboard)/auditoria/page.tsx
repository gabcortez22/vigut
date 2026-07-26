import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

export default async function AuditoriaPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "auditoria")) redirect("/");

  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 300,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Auditoría</h1>
        <p className="text-sm text-muted-foreground">Quién hizo qué cambio y cuándo.</p>
      </div>
      <div className="space-y-1">
        {logs.map((log) => (
          <div key={log.id} className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm">
            <Badge variant="outline">{log.action}</Badge>
            <span className="flex-1 px-3 text-muted-foreground">
              {log.entityType} · {log.entityId.length > 12 ? `${log.entityId.slice(0, 8)}…` : log.entityId}
            </span>
            <span className="text-muted-foreground">{log.user.name}</span>
            <span className="w-40 text-right text-muted-foreground">{log.createdAt.toLocaleString("es")}</span>
          </div>
        ))}
        {logs.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay actividad registrada.</p>}
      </div>
    </div>
  );
}
