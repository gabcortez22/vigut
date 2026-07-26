import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { CancelOrderButton } from "@/components/pedidos/CancelOrderButton";

const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  asignado: "Asignado",
  en_ruta: "En ruta",
  entregado: "Entregado",
  cancelado: "Cancelado",
};
const PAYMENT_LABELS: Record<string, string> = {
  adelantado: "Adelantado",
  contra_entrega: "Contra entrega",
  credito: "Crédito",
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(n);

export default async function PedidoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "pedidos")) redirect("/");

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      client: true,
      seller: { select: { name: true } },
      items: { include: { product: true } },
      routeOrders: { include: { route: { include: { driver: { select: { name: true } } } } } },
      delivery: true,
    },
  });
  if (!order) notFound();
  if (scopedToOwnClients(user) && order.sellerId !== user.id) redirect("/pedidos");

  const routeOrder = order.routeOrders[0];
  const canCancel = canAccess(user, "pedidos") && order.status !== "entregado" && order.status !== "cancelado";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">{order.code}</h1>
            <Badge variant="secondary">{STATUS_LABELS[order.status]}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            <Link href={`/clientes/${order.client.id}`} className="text-primary hover:underline">
              {order.client.name}
            </Link>{" "}
            · Vendedor: {order.seller.name} · {order.scheduledDate.toLocaleDateString("es")}
          </p>
        </div>
        {canCancel && <CancelOrderButton orderId={order.id} />}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-md border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Forma de pago</p>
          <p className="font-medium">{PAYMENT_LABELS[order.paymentType]}</p>
        </div>
        <div className="rounded-md border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="font-medium">{formatCurrency(order.total.toNumber())}</p>
        </div>
        <div className="rounded-md border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Ruta</p>
          <p className="font-medium">
            {routeOrder ? (
              <>
                {routeOrder.route.driver.name} — {routeOrder.route.date.toLocaleDateString("es")}
              </>
            ) : (
              "Sin asignar"
            )}
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-medium text-foreground">Productos</h2>
        <div className="overflow-hidden rounded-md border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3 text-left font-medium">Producto</th>
                <th className="p-3 text-left font-medium">Cantidad</th>
                <th className="p-3 text-left font-medium">Precio unitario</th>
                <th className="p-3 text-left font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-t border-border">
                  <td className="p-3">{item.product.name}</td>
                  <td className="p-3">{item.quantity}</td>
                  <td className="p-3">{formatCurrency(item.unitPrice.toNumber())}</td>
                  <td className="p-3">{formatCurrency(item.quantity * item.unitPrice.toNumber())}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {order.delivery && (
        <div>
          <h2 className="mb-3 text-lg font-medium text-foreground">Entrega</h2>
          <div className="rounded-md border border-border bg-card p-4 text-sm">
            <p>Entregado el {order.delivery.deliveredAt.toLocaleString("es")}</p>
            <p>
              Cobrado: {formatCurrency(order.delivery.paymentCollected.toNumber())} (
              {order.delivery.paymentMethod})
            </p>
            {order.delivery.envasesRetornados > 0 && (
              <p>Envases retornados: {order.delivery.envasesRetornados}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
