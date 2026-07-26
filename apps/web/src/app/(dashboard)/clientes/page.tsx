import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { redirect } from "next/navigation";
import { prisma, type Client } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/dashboard/DataTable";
import { Plus } from "lucide-react";

const TYPE_LABELS: Record<string, string> = { empresa: "Empresa", negocio: "Negocio", persona: "Persona" };
const TERMS_LABELS: Record<string, string> = {
  adelantado: "Adelantado",
  contra_entrega: "Contra entrega",
  credito: "Crédito",
};

type Row = Client & { seller: { name: string } | null };

const columns: ColumnDef<Row, any>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <Link href={`/clientes/${row.original.id}`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  {
    accessorKey: "type",
    header: "Tipo",
    cell: ({ row }) => <Badge variant="outline">{TYPE_LABELS[row.original.type]}</Badge>,
  },
  { accessorKey: "phone", header: "Teléfono" },
  {
    accessorKey: "paymentTerms",
    header: "Condición de pago",
    cell: ({ row }) => <Badge variant="secondary">{TERMS_LABELS[row.original.paymentTerms]}</Badge>,
  },
  {
    id: "seller",
    header: "Vendedor",
    accessorFn: (row) => row.seller?.name ?? "—",
  },
];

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
      <DataTable columns={columns} data={clients} searchPlaceholder="Buscar cliente..." />
    </div>
  );
}
