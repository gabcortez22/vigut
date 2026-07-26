import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { redirect } from "next/navigation";
import { prisma, type Product } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, hasRole } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/dashboard/DataTable";
import { Plus } from "lucide-react";

const columns: ColumnDef<Product, any>[] = [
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
      row.original.referencePrice
        ? new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(
            row.original.referencePrice.toNumber()
          )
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

export default async function ProductosPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "productos")) redirect("/");

  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Productos</h1>
          <p className="text-sm text-muted-foreground">Catálogo de presentaciones de agua.</p>
        </div>
        {hasRole(user, "admin") && (
          <Button asChild>
            <Link href="/productos/nuevo">
              <Plus className="h-4 w-4" />
              Nuevo producto
            </Link>
          </Button>
        )}
      </div>
      <DataTable columns={columns} data={products} searchPlaceholder="Buscar producto..." />
    </div>
  );
}
