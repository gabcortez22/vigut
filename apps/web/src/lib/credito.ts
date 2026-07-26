import { prisma } from "@vigut/db";

// Saldo de credito de un cliente:
// total de pedidos a credito no pagados - pagos aplicados a credito.
export async function getCreditBalance(clientId: string) {
  const [orders, payments] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { clientId, paymentType: "credito", paymentStatus: { not: "pagado" } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { clientId, method: "credito_aplicado" },
    }),
  ]);

  const owed = orders._sum.total?.toNumber() ?? 0;
  const paid = payments._sum.amount?.toNumber() ?? 0;
  return Math.max(owed - paid, 0);
}

// Resumen de cobranza: un renglon por cliente con al menos un pedido a
// credito impago, con la fecha del pedido a credito impago mas antiguo
// (para medir antiguedad). La condicion de pago vive en el pedido, no en el
// cliente, asi que el universo de clientes sale de los pedidos, no de Client.
export async function getCobranzaSummary() {
  const clientIds = await prisma.order.findMany({
    where: { paymentType: "credito", paymentStatus: { not: "pagado" } },
    select: { clientId: true },
    distinct: ["clientId"],
  });

  const creditClients = await prisma.client.findMany({
    where: { id: { in: clientIds.map((c) => c.clientId) }, deletedAt: null },
    select: { id: true, name: true, creditLimit: true },
  });

  const summaries = await Promise.all(
    creditClients.map(async (client) => {
      const [balance, oldestUnpaid] = await Promise.all([
        getCreditBalance(client.id),
        prisma.order.findFirst({
          where: { clientId: client.id, paymentType: "credito", paymentStatus: { not: "pagado" } },
          orderBy: { scheduledDate: "asc" },
          select: { scheduledDate: true },
        }),
      ]);

      const overdueDays = oldestUnpaid
        ? Math.floor((Date.now() - oldestUnpaid.scheduledDate.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      return {
        clientId: client.id,
        clientName: client.name,
        creditLimit: client.creditLimit?.toNumber() ?? null,
        balance,
        oldestUnpaidDate: oldestUnpaid?.scheduledDate ?? null,
        overdueDays,
      };
    })
  );

  return summaries.filter((s) => s.balance > 0).sort((a, b) => b.overdueDays - a.overdueDays);
}

export async function wouldExceedCreditLimit(clientId: string, additionalAmount: number) {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  // Sin limite configurado no hay tope que validar (no bloquea el pedido a credito).
  if (!client || client.creditLimit == null) return false;

  const current = await getCreditBalance(clientId);
  return current + additionalAmount > client.creditLimit.toNumber();
}
