import { notFound, redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";
import { ProductoForm } from "@/components/productos/ProductoForm";

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "admin")) redirect("/productos");

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Editar producto</h1>
      </div>
      <ProductoForm
        productId={product.id}
        defaultValues={{
          name: product.name,
          unit: product.unit,
          returnable: product.returnable,
          referencePrice: product.referencePrice?.toNumber(),
          active: product.active,
        }}
      />
    </div>
  );
}
