import { NextResponse } from "next/server";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { toCsv, csvResponse } from "@/lib/csv";

const today = () => new Date().toISOString().slice(0, 10);

async function exportPedidos(user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) {
  if (!canAccess(user, "pedidos")) return null;

  const orders = await prisma.order.findMany({
    where: scopedToOwnClients(user) ? { sellerId: user.id } : {},
    include: { client: true, seller: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const csv = toCsv(
    orders.map((o) => ({
      codigo: o.code,
      cliente: o.client.name,
      vendedor: o.seller.name,
      fecha: o.scheduledDate.toISOString().slice(0, 10),
      estado: o.status,
      forma_pago: o.paymentType,
      estado_pago: o.paymentStatus,
      total: o.total.toString(),
    })),
    [
      { key: "codigo", header: "Código" },
      { key: "cliente", header: "Cliente" },
      { key: "vendedor", header: "Vendedor" },
      { key: "fecha", header: "Fecha" },
      { key: "estado", header: "Estado" },
      { key: "forma_pago", header: "Forma de pago" },
      { key: "estado_pago", header: "Estado de pago" },
      { key: "total", header: "Total" },
    ]
  );

  return csvResponse(`pedidos-${today()}.csv`, csv);
}

async function exportPagos(user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) {
  if (!canAccess(user, "cobranza")) return null;

  const payments = await prisma.payment.findMany({
    include: { client: true, collector: { select: { name: true } }, order: { select: { code: true } } },
    orderBy: { createdAt: "desc" },
  });

  const csv = toCsv(
    payments.map((p) => ({
      fecha: p.createdAt.toISOString(),
      cliente: p.client.name,
      pedido: p.order?.code ?? "",
      monto: p.amount.toString(),
      metodo: p.method,
      registrado_por: p.collector.name,
    })),
    [
      { key: "fecha", header: "Fecha" },
      { key: "cliente", header: "Cliente" },
      { key: "pedido", header: "Pedido" },
      { key: "monto", header: "Monto" },
      { key: "metodo", header: "Método" },
      { key: "registrado_por", header: "Registrado por" },
    ]
  );

  return csvResponse(`pagos-${today()}.csv`, csv);
}

async function exportEnvases(user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) {
  if (!canAccess(user, "envases")) return null;

  const { getAllEnvaseBalances } = await import("@/lib/envases");
  const balances = await getAllEnvaseBalances();

  const csv = toCsv(balances, [
    { key: "clientName", header: "Cliente" },
    { key: "productName", header: "Producto" },
    { key: "balance", header: "Balance" },
  ]);

  return csvResponse(`envases-${today()}.csv`, csv);
}

export async function GET(_req: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const handlers: Record<
    string,
    (u: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) => Promise<Response | null>
  > = {
    pedidos: exportPedidos,
    pagos: exportPagos,
    envases: exportEnvases,
  };

  const handler = handlers[resource];
  if (!handler) {
    return NextResponse.json({ error: "Recurso de exportación desconocido" }, { status: 404 });
  }

  const result = await handler(user);
  if (!result) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  return result;
}
