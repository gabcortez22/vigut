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

export async function wouldExceedCreditLimit(clientId: string, additionalAmount: number) {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client || client.paymentTerms !== "credito" || client.creditLimit == null) return false;

  const current = await getCreditBalance(clientId);
  return current + additionalAmount > client.creditLimit.toNumber();
}
