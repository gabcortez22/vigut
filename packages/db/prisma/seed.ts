import { prisma } from "../src/client";

const ROLES = ["admin", "ventas", "despacho", "cobranza", "repartidor"] as const;

async function main() {
  for (const name of ROLES) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log(`Seeded roles: ${ROLES.join(", ")}`);

  const products = [
    { name: "Botellón 20L", unit: "botellón", returnable: true, referencePrice: 8 },
    { name: "Botella 600ml (paquete x12)", unit: "paquete", returnable: false, referencePrice: 6 },
    { name: "Botella 1.5L (paquete x6)", unit: "paquete", returnable: false, referencePrice: 5 },
  ];
  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: p });
    }
  }
  console.log("Seeded example products.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
