"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/dashboard/DataTable";

export type ProductoRow = {
  id: string;
  name: string;
  unit: string;
  referencePrice: number | null;
  returnable: boolean;
  active: boolean;
};

const columns: ColumnDef<ProductoRow, any>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    cell: ({ row }) => (
      <Link href={`/productos/${row.original.id}/editar`} className="font-medium text-primary hover:underline">
        {row.original.name}
      </Link>
    ),
  },
  { accessorKey: "unit", header: "Unidad" },
  {
    accessorKey: "referencePrice",
    header: "Precio referencia",
    cell: ({ row }) =>
      row.original.referencePrice != null
        ? new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(row.original.referencePrice)
        : "—",
  },
  {
    accessorKey: "returnable",
    header: "Envase retornable",
    cell: ({ row }) => (row.original.returnable ? <Badge variant="secondary">Sí</Badge> : "No"),
  },
  {
    accessorKey: "active",
    header: "Estado",
    cell: ({ row }) =>
      row.original.active ? (
        <Badge className="bg-success text-success-foreground">Activo</Badge>
      ) : (
        <Badge variant="outline">Inactivo</Badge>
      ),
  },
];

export function ProductosTable({ products }: { products: ProductoRow[] }) {
  return <DataTable columns={columns} data={products} searchPlaceholder="Buscar producto..." />;
}
