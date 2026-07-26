import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { getEnvaseBalance } from "@/lib/envases";
import { getCreditBalance } from "@/lib/credito";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const TYPE_LABELS: Record<string, string> = { empresa: "Empresa", negocio: "Negocio", persona: "Persona" };
const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  asignado: "Asignado",
  en_ruta: "En ruta",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(n);

export default async function ClienteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "clientes")) redirect("/");

  const client = await prisma.client.findUnique({
    where: { id },
    include: { seller: { select: { name: true } } },
  });
  if (!client || client.deletedAt) notFound();
  if (scopedToOwnClients(user) && client.sellerId !== user.id) redirect("/clientes");

  const [orders, envaseBalance, creditBalance] = await Promise.all([
    prisma.order.findMany({
      where: { clientId: id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    getEnvaseBalance(id),
    getCreditBalance(id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">{client.name}</h1>
            <Badge variant="outline">{TYPE_LABELS[client.type]}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {client.phone ?? "Sin teléfono"} · {client.address ?? "Sin dirección"} · Vendedor: {client.seller?.name ?? "—"}
            {client.lat != null && client.lng != null && (
              <>
                {" · "}
                <a
                  href={`https://maps.google.com/?q=${client.lat},${client.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  Ver ubicación
                </a>
              </>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/clientes/${id}/editar`}>Editar</Link>
          </Button>
          <Button asChild>
            <Link href={`/pedidos/nuevo?clientId=${id}`}>Nuevo pedido</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(client.creditLimit != null || creditBalance > 0) && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Saldo de crédito</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold text-foreground">{formatCurrency(creditBalance)}</div>
              {client.creditLimit && (
                <p className="text-xs text-muted-foreground">Límite: {formatCurrency(client.creditLimit.toNumber())}</p>
              )}
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Envases pendientes</CardTitle>
          </CardHeader>
          <CardContent>
            {envaseBalance.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin envases pendientes.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {envaseBalance.map((e) => (
                  <li key={e.productId} className="flex justify-between">
                    <span>{e.productName}</span>
                    <span className="font-medium">{e.balance}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-medium text-foreground">Pedidos recientes</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">Este cliente todavía no tiene pedidos.</p>
        ) : (
          <div className="space-y-2">
            {orders.map((o) => (
              <Link
                key={o.id}
                href={`/pedidos/${o.id}`}
                className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm hover:bg-muted/50"
              >
                <span className="font-medium">{o.code}</span>
                <span className="text-muted-foreground">{o.scheduledDate.toLocaleDateString("es")}</span>
                <Badge variant="secondary">{STATUS_LABELS[o.status]}</Badge>
                <span className="font-medium">{formatCurrency(o.total.toNumber())}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
