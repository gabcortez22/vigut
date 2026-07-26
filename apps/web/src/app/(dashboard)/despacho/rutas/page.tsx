import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

const STATUS_LABELS: Record<string, string> = {
  planificada: "Planificada",
  en_curso: "En curso",
  finalizada: "Finalizada",
};

export default async function RutasPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "despacho")) redirect("/");

  const routes = await prisma.route.findMany({
    include: { driver: { select: { name: true } }, routeOrders: true },
    orderBy: { date: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Rutas</h1>
      </div>
      <div className="space-y-2">
        {routes.map((route) => (
          <Link
            key={route.id}
            href={`/despacho/rutas/${route.id}`}
            className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm hover:bg-muted/50"
          >
            <span className="font-medium">{route.driver.name}</span>
            <span className="text-muted-foreground">{route.zone ?? "Sin zona"}</span>
            <span className="text-muted-foreground">{route.date.toLocaleDateString("es")}</span>
            <span className="text-muted-foreground">{route.routeOrders.length} paradas</span>
            <Badge variant="secondary">{STATUS_LABELS[route.status]}</Badge>
          </Link>
        ))}
        {routes.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay rutas creadas.</p>}
      </div>
    </div>
  );
}
