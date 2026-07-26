import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { getWarehouseStock } from "@/lib/stock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EntradaBodegaForm } from "@/components/stock/EntradaBodegaForm";

export default async function StockPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "stock")) redirect("/");

  const [stock, products] = await Promise.all([
    getWarehouseStock(),
    prisma.product.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Stock de bodega</h1>
        </div>
        <Button variant="outline" asChild>
          <Link href="/stock/movimientos">Ver movimientos</Link>
        </Button>
      </div>

      <EntradaBodegaForm products={products} />

      <div className="space-y-2">
        {stock.map((s) => (
          <div key={s.productId} className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm">
            <span className="font-medium">{s.productName}</span>
            <span className="text-muted-foreground">{s.unit}</span>
            <Badge variant={s.stock <= 0 ? "destructive" : "secondary"}>{s.stock} en bodega</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
