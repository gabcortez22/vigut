import { DollarSign, Truck, AlertCircle } from "lucide-react";
import { prisma } from "@vigut/db";
import { StatsCard } from "@/components/dashboard/StatsCard";

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

async function getKpis() {
  const { start, end } = todayRange();

  const [ventasHoy, entregasHoy, cobrosPendientes] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { scheduledDate: { gte: start, lt: end }, status: { not: "cancelado" } },
    }),
    prisma.delivery.count({
      where: { deliveredAt: { gte: start, lt: end } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { paymentType: "credito", paymentStatus: { not: "pagado" } },
    }),
  ]);

  return {
    ventasHoy: ventasHoy._sum.total?.toNumber() ?? 0,
    entregasHoy,
    cobrosPendientes: cobrosPendientes._sum.total?.toNumber() ?? 0,
  };
}

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(n);

export default async function DashboardPage() {
  const { ventasHoy, entregasHoy, cobrosPendientes } = await getKpis();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Resumen</h1>
        <p className="text-sm text-muted-foreground">Lo que pasa hoy en la operación.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard label="Ventas de hoy" value={formatCurrency(ventasHoy)} icon={DollarSign} />
        <StatsCard label="Entregas de hoy" value={String(entregasHoy)} icon={Truck} tone="success" />
        <StatsCard
          label="Crédito pendiente de cobro"
          value={formatCurrency(cobrosPendientes)}
          icon={AlertCircle}
          tone="warning"
        />
      </div>
    </div>
  );
}
