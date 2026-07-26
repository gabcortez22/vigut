import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { getAllEnvaseBalances } from "@/lib/envases";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default async function EnvasesPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "envases")) redirect("/");

  const balances = await getAllEnvaseBalances();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Envases retornables</h1>
          <p className="text-sm text-muted-foreground">Envases pendientes de devolución por cliente.</p>
        </div>
        <Button variant="outline" asChild>
          <a href="/api/export/envases">
            <Download className="h-4 w-4" />
            Exportar CSV
          </a>
        </Button>
      </div>

      {balances.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay envases pendientes de devolución.</p>
      ) : (
        <div className="space-y-2">
          {balances.map((b) => (
            <Link
              key={`${b.clientId}-${b.productId}`}
              href={`/clientes/${b.clientId}`}
              className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm hover:bg-muted/50"
            >
              <span className="font-medium">{b.clientName}</span>
              <span className="text-muted-foreground">{b.productName}</span>
              <Badge variant={b.balance > 0 ? "outline" : "secondary"}>
                {b.balance > 0 ? `Debe ${b.balance}` : `A favor ${Math.abs(b.balance)}`}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
