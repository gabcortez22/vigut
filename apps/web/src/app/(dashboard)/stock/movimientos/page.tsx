import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";

const TYPE_LABELS: Record<string, string> = {
  entrada_bodega: "Entrada a bodega",
  salida_camion: "Salida a camión",
  entrega: "Entrega",
  retorno_camion: "Retorno de camión",
  ajuste: "Ajuste",
};

export default async function MovimientosStockPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "stock")) redirect("/");

  const movements = await prisma.stockMovement.findMany({
    include: { product: true, driver: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Movimientos de stock</h1>
      </div>
      <div className="space-y-1">
        {movements.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm">
            <Badge variant="outline">{TYPE_LABELS[m.type]}</Badge>
            <span className="flex-1 px-3">{m.product.name}</span>
            <span className="w-16 text-right font-medium">{m.quantity}</span>
            <span className="w-32 text-right text-muted-foreground">{m.driver?.name ?? "—"}</span>
            <span className="w-40 text-right text-muted-foreground">{m.createdAt.toLocaleString("es")}</span>
          </div>
        ))}
        {movements.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay movimientos.</p>}
      </div>
    </div>
  );
}
