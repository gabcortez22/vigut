import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { RutaBuilder } from "@/components/despacho/RutaBuilder";

export default async function NuevaRutaPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "despacho")) redirect("/");

  const [orders, drivers] = await Promise.all([
    prisma.order.findMany({
      where: { status: "pendiente" },
      include: { client: { select: { name: true } } },
      orderBy: { scheduledDate: "asc" },
    }),
    prisma.user.findMany({
      where: { active: true, roles: { some: { role: { name: "repartidor" } } } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Armar ruta</h1>
        <p className="text-sm text-muted-foreground">
          Selecciona los pedidos, el repartidor y el orden de las paradas.
        </p>
      </div>
      <RutaBuilder
        orders={orders.map((o) => ({ id: o.id, code: o.code, clientName: o.client.name, total: o.total.toNumber() }))}
        drivers={drivers.map((d) => ({ id: d.id, name: d.name }))}
      />
    </div>
  );
}
