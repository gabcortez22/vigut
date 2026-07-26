import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";
import { ProductoForm } from "@/components/productos/ProductoForm";

export default async function NuevoProductoPage() {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "admin")) redirect("/productos");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Nuevo producto</h1>
      </div>
      <ProductoForm />
    </div>
  );
}
