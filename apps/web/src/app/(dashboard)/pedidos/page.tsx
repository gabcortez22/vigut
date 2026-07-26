import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { redirect } from "next/navigation";
import { prisma, type Order } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/dashboard/DataTable";
import { Plus } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  asignado: "Asignado",
  en_ruta: "En ruta",
  entregado: "Entregado",
  cancelado: "Cancelado",
};
const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  pendiente: "outline",
  asignado: "secondary",
  en_ruta: "default",
  entregado: "secondary",
  cancelado: "destructive",
};

type Row = Order & { client: { name: string } };

const columns: ColumnDef<Row, any>[] = [
  {
    accessorKey: "code",
    header: "Código",
    cell: ({ row }) => (
      <Link href={`/pedidos/${row.original.id}`} className="font-medium text-primary hover:underline">
        {row.original.code}
      </Link>
    ),
  },
  { id: "client", header: "Cliente", accessorFn: (row) => row.client.name },
  {
    accessorKey: "scheduledDate",
    header: "Fecha",
    cell: ({ row }) => row.original.scheduledDate.toLocaleDateString("es"),
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => (
      <Badge variant={STATUS_VARIANT[row.original.status]}>{STATUS_LABELS[row.original.status]}</Badge>
    ),
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({ row }) =>
      new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(row.original.total.toNumber()),
  },
];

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
        <Button asChild>
          <Link href="/pedidos/nuevo">
            <Plus className="h-4 w-4" />
            Nuevo pedido
          </Link>
        </Button>
      </div>
      <DataTable columns={columns} data={orders} searchPlaceholder="Buscar por código o cliente..." />
    </div>
  );
}
