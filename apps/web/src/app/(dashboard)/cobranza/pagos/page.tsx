import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const METHOD_LABELS: Record<string, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  credito: "Crédito",
  credito_aplicado: "Aplicado a crédito",
  no_aplica: "No aplica",
};

export default async function PagosPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "cobranza")) redirect("/");

  const payments = await prisma.payment.findMany({
    include: { client: { select: { name: true } }, collector: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Historial de pagos</h1>
        <Button variant="outline" asChild>
          <a href="/api/export/pagos">
            <Download className="h-4 w-4" />
            Exportar CSV
          </a>
        </Button>
      </div>
      <div className="space-y-1">
        {payments.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm">
            <span className="font-medium">{p.client.name}</span>
            <Badge variant="outline">{METHOD_LABELS[p.method]}</Badge>
            <span className="font-medium">
              {new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(p.amount.toNumber())}
            </span>
            <span className="text-muted-foreground">{p.collector.name}</span>
            <span className="text-muted-foreground">{p.createdAt.toLocaleString("es")}</span>
          </div>
        ))}
        {payments.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay pagos registrados.</p>}
      </div>
    </div>
  );
}
