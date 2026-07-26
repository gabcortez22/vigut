import { notFound, redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { ClienteForm } from "@/components/clientes/ClienteForm";

export default async function EditarClientePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "clientes")) redirect("/");

  const client = await prisma.client.findUnique({ where: { id } });
  if (!client || client.deletedAt) notFound();
  if (scopedToOwnClients(user) && client.sellerId !== user.id) redirect("/clientes");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Editar cliente</h1>
        <p className="text-sm text-muted-foreground">{client.name}</p>
      </div>
      <ClienteForm
        clientId={client.id}
        defaultValues={{
          name: client.name,
          type: client.type,
          taxId: client.taxId ?? undefined,
          phone: client.phone ?? undefined,
          address: client.address ?? undefined,
          creditLimit: client.creditLimit?.toNumber(),
          lat: client.lat?.toNumber(),
          lng: client.lng?.toNumber(),
        }}
      />
    </div>
  );
}
