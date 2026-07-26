"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/dashboard/DataTable";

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

export type PedidoRow = {
  id: string;
  code: string;
  clientName: string;
  scheduledDate: string;
  status: string;
  total: number;
};

const columns: ColumnDef<PedidoRow, any>[] = [
  {
    accessorKey: "code",
    header: "Código",
    cell: ({ row }) => (
      <Link href={`/pedidos/${row.original.id}`} className="font-medium text-primary hover:underline">
        {row.original.code}
      </Link>
    ),
  },
  { accessorKey: "clientName", header: "Cliente" },
  {
    accessorKey: "scheduledDate",
    header: "Fecha",
    cell: ({ row }) => new Date(row.original.scheduledDate).toLocaleDateString("es"),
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
      new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(row.original.total),
  },
];

export function PedidosTable({ orders }: { orders: PedidoRow[] }) {
  return <DataTable columns={columns} data={orders} searchPlaceholder="Buscar por código o cliente..." />;
}
