import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, hasRole } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { ProductosTable } from "@/components/productos/ProductosTable";
import { Plus } from "lucide-react";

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
      <ProductosTable
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          unit: p.unit,
          referencePrice: p.referencePrice?.toNumber() ?? null,
          returnable: p.returnable,
          active: p.active,
        }))}
      />
    </div>
  );
}
