import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { PedidosTable } from "@/components/pedidos/PedidosTable";
import { Plus, Download } from "lucide-react";

export default async function PedidosPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "pedidos")) redirect("/");

  const orders = await prisma.order.findMany({
    where: scopedToOwnClients(user) ? { sellerId: user.id } : {},
    include: { client: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Pedidos</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/api/export/pedidos">
              <Download className="h-4 w-4" />
              Exportar CSV
            </a>
          </Button>
          <Button asChild>
            <Link href="/pedidos/nuevo">
              <Plus className="h-4 w-4" />
              Nuevo pedido
            </Link>
          </Button>
        </div>
      </div>
      <PedidosTable
        orders={orders.map((o) => ({
          id: o.id,
          code: o.code,
          clientName: o.client.name,
          scheduledDate: o.scheduledDate.toISOString(),
          status: o.status,
          total: o.total.toNumber(),
        }))}
      />
    </div>
  );
}
