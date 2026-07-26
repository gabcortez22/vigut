import { prisma } from "@vigut/db";

// Balance de envases retornables de un cliente, por producto.
// balance > 0 => el cliente tiene envases pendientes de devolver.
export async function getEnvaseBalance(clientId: string) {
  const moves = await prisma.envaseMovement.groupBy({
    by: ["productId"],
    where: { clientId },
    _sum: { deliveredQty: true, returnedQty: true },
  });

  const products = await prisma.product.findMany({
    where: { id: { in: moves.map((m) => m.productId) } },
    select: { id: true, name: true },
  });
  const productName = new Map(products.map((p) => [p.id, p.name]));

  return moves
    .map((m) => ({
      productId: m.productId,
      productName: productName.get(m.productId) ?? "Producto",
      balance: (m._sum.deliveredQty ?? 0) - (m._sum.returnedQty ?? 0),
    }))
    .filter((m) => m.balance !== 0);
}
