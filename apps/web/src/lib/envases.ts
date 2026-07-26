import { prisma } from "@vigut/db";

// Balance de envases de todos los clientes, agrupado por cliente + producto.
// Usado en la pantalla /envases para ver el panorama completo, no solo el de un cliente.
export async function getAllEnvaseBalances() {
  const moves = await prisma.envaseMovement.groupBy({
    by: ["clientId", "productId"],
    _sum: { deliveredQty: true, returnedQty: true },
  });

  const [clients, products] = await Promise.all([
    prisma.client.findMany({
      where: { id: { in: moves.map((m) => m.clientId) } },
      select: { id: true, name: true },
    }),
    prisma.product.findMany({
      where: { id: { in: moves.map((m) => m.productId) } },
      select: { id: true, name: true },
    }),
  ]);
  const clientName = new Map(clients.map((c) => [c.id, c.name]));
  const productName = new Map(products.map((p) => [p.id, p.name]));

  return moves
    .map((m) => ({
      clientId: m.clientId,
      clientName: clientName.get(m.clientId) ?? "Cliente",
      productId: m.productId,
      productName: productName.get(m.productId) ?? "Producto",
      balance: (m._sum.deliveredQty ?? 0) - (m._sum.returnedQty ?? 0),
    }))
    .filter((m) => m.balance !== 0)
    .sort((a, b) => b.balance - a.balance);
}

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
