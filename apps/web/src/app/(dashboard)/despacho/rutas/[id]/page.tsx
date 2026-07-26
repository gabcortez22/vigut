import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

const STOP_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  entregado: "Entregado",
  no_entregado: "No entregado",
};
const STOP_VARIANT: Record<string, "outline" | "secondary" | "destructive"> = {
  pendiente: "outline",
  entregado: "secondary",
  no_entregado: "destructive",
};

export default async function RutaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "despacho")) redirect("/");

  const route = await prisma.route.findUnique({
    where: { id },
    include: {
      driver: true,
      routeOrders: {
        orderBy: { sequence: "asc" },
        include: { order: { include: { client: true } } },
      },
    },
  });
  if (!route) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Ruta de {route.driver.name}</h1>
        <p className="text-sm text-muted-foreground">
          {route.date.toLocaleDateString("es")} · {route.zone ?? "Sin zona"}
        </p>
      </div>

      <ol className="space-y-2">
        {route.routeOrders.map((ro) => (
          <li
            key={ro.id}
            className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm"
          >
            <span className="w-6 text-center font-medium text-muted-foreground">{ro.sequence}</span>
            <Link href={`/pedidos/${ro.order.id}`} className="flex-1 px-3 text-primary hover:underline">
              {ro.order.code} — {ro.order.client.name}
            </Link>
            <span className="text-muted-foreground">
              {new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(ro.order.total.toNumber())}
            </span>
            <Badge variant={STOP_VARIANT[ro.stopStatus]} className="ml-3">
              {STOP_LABELS[ro.stopStatus]}
            </Badge>
          </li>
        ))}
      </ol>
    </div>
  );
}
