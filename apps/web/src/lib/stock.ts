import { prisma } from "@vigut/db";

// Convencion de signos: entrada_bodega y retorno_camion suman a bodega,
// salida_camion resta de bodega (paso a camion), ajuste guarda la cantidad
// ya con signo (positivo o negativo) tal cual la ingresa quien la registra.
// "entrega" no afecta el nivel de bodega: ese producto ya salio de bodega
// al momento del salida_camion; entrega solo mueve camion -> cliente.
export async function getWarehouseStock() {
  const movements = await prisma.stockMovement.groupBy({
    by: ["productId", "type"],
    _sum: { quantity: true },
  });

  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });

  return products.map((product) => {
    const forType = (type: string) =>
      movements.find((m) => m.productId === product.id && m.type === type)?._sum.quantity ?? 0;

    const stock =
      forType("entrada_bodega") - forType("salida_camion") + forType("retorno_camion") + forType("ajuste");

    return { productId: product.id, productName: product.name, unit: product.unit, stock };
  });
}

export async function registerEntradaBodega(productId: string, quantity: number, userId: string) {
  return prisma.stockMovement.create({
    data: { productId, type: "entrada_bodega", quantity, createdBy: userId },
  });
}
