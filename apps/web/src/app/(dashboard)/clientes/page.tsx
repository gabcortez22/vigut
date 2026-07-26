import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { ClientesTable } from "@/components/clientes/ClientesTable";
import { Plus } from "lucide-react";

export default async function ClientesPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "clientes")) redirect("/");

  const clients = await prisma.client.findMany({
    where: {
      deletedAt: null,
      ...(scopedToOwnClients(user) ? { sellerId: user.id } : {}),
    },
    include: { seller: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Clientes</h1>
          <p className="text-sm text-muted-foreground">
            {scopedToOwnClients(user) ? "Tus clientes." : "Todos los clientes."}
          </p>
        </div>
        <Button asChild>
          <Link href="/clientes/nuevo">
            <Plus className="h-4 w-4" />
            Nuevo cliente
          </Link>
        </Button>
      </div>
      <ClientesTable
        clients={clients.map((c) => ({
          id: c.id,
          name: c.name,
          type: c.type,
          phone: c.phone,
          creditLimit: c.creditLimit?.toNumber() ?? null,
          sellerName: c.seller?.name ?? null,
        }))}
      />
    </div>
  );
}
