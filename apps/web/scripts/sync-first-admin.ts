// Script de desarrollo: en local, Clerk no puede llegar al webhook
// (localhost no es alcanzable desde internet), asi que este script hace
// manualmente lo que /api/webhooks/clerk hace en produccion: trae los
// usuarios ya registrados en Clerk y los sincroniza a la tabla local,
// dando rol "admin" al primero para poder entrar al panel.
import { prisma } from "@vigut/db";

async function main() {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) throw new Error("Falta CLERK_SECRET_KEY");

  const res = await fetch("https://api.clerk.com/v1/users", {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  if (!res.ok) throw new Error(`Clerk API respondio ${res.status}: ${await res.text()}`);

  const clerkUsers = (await res.json()) as Array<{
    id: string;
    email_addresses: { email_address: string }[];
    first_name: string | null;
    last_name: string | null;
    phone_numbers: { phone_number: string }[];
  }>;

  if (clerkUsers.length === 0) {
    console.log("No hay usuarios en Clerk todavia. Registrate primero en /login.");
    return;
  }

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: "admin" } });

  for (const [index, cu] of clerkUsers.entries()) {
    const email = cu.email_addresses[0]?.email_address;
    if (!email) continue;
    const name = [cu.first_name, cu.last_name].filter(Boolean).join(" ") || email;

    const user = await prisma.user.upsert({
      where: { clerkId: cu.id },
      update: { name, email, phone: cu.phone_numbers[0]?.phone_number },
      create: { clerkId: cu.id, name, email, phone: cu.phone_numbers[0]?.phone_number },
    });

    if (index === 0) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: adminRole.id } },
        update: {},
        create: { userId: user.id, roleId: adminRole.id },
      });
      console.log(`Sincronizado y con rol admin: ${email}`);
    } else {
      console.log(`Sincronizado (sin rol todavia, asignalo en /usuarios): ${email}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
