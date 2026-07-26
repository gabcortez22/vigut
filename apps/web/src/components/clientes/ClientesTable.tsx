"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/dashboard/DataTable";

const TYPE_LABELS: Record<string, string> = { empresa: "Empresa", negocio: "Negocio", persona: "Persona" };

export type ClienteRow = {
  id: string;
  name: string;
  type: string;
  phone: string | null;
  creditLimit: number | null;
  sellerName: string | null;
};

const columns: ColumnDef<ClienteRow, any>[] = [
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
    accessorKey: "creditLimit",
    header: "Límite de crédito",
    cell: ({ row }) =>
      row.original.creditLimit != null
        ? new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(row.original.creditLimit)
        : "—",
  },
  { accessorKey: "sellerName", header: "Vendedor", cell: ({ row }) => row.original.sellerName ?? "—" },
];

export function ClientesTable({ clients }: { clients: ClienteRow[] }) {
  return <DataTable columns={columns} data={clients} searchPlaceholder="Buscar cliente..." />;
}
