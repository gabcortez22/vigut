import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { PedidoForm } from "@/components/pedidos/PedidoForm";

export default async function NuevoPedidoPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string }>;
}) {
  const { clientId } = await searchParams;
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "pedidos")) redirect("/");

  const [clients, products] = await Promise.all([
    prisma.client.findMany({
      where: { deletedAt: null, ...(scopedToOwnClients(user) ? { sellerId: user.id } : {}) },
      select: { id: true, name: true, paymentTerms: true },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: { active: true },
      select: { id: true, name: true, unit: true, returnable: true, referencePrice: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Nuevo pedido</h1>
      </div>
      <PedidoForm
        clients={clients}
        products={products.map((p) => ({ ...p, referencePrice: p.referencePrice?.toNumber() ?? null }))}
        defaultClientId={clientId}
      />
    </div>
  );
}
