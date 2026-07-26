import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck } from "lucide-react";

export default async function DespachoPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "despacho")) redirect("/");

  const pendingOrders = await prisma.order.findMany({
    where: { status: "pendiente" },
    include: { client: true },
    orderBy: { scheduledDate: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Despacho</h1>
          <p className="text-sm text-muted-foreground">Pedidos pendientes de asignar a una ruta.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/despacho/rutas">Ver rutas</Link>
          </Button>
          <Button asChild disabled={pendingOrders.length === 0}>
            <Link href="/despacho/rutas/nueva">
              <Truck className="h-4 w-4" />
              Armar ruta
            </Link>
          </Button>
        </div>
      </div>

      {pendingOrders.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay pedidos pendientes de ruta.</p>
      ) : (
        <div className="space-y-2">
          {pendingOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm"
            >
              <div>
                <span className="font-medium">{order.code}</span>
                <span className="ml-2 text-muted-foreground">{order.client.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground">{order.scheduledDate.toLocaleDateString("es")}</span>
                <Badge variant="outline">
                  {new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(order.total.toNumber())}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
