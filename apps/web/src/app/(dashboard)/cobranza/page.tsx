import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { getCobranzaSummary } from "@/lib/credito";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(n);

export default async function CobranzaPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "cobranza")) redirect("/");

  const summary = await getCobranzaSummary();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Cobranza</h1>
          <p className="text-sm text-muted-foreground">Saldos de crédito pendientes, del más antiguo al más nuevo.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/cobranza/pagos">Historial de pagos</Link>
          </Button>
          <Button asChild>
            <Link href="/cobranza/pagos/nuevo">Registrar pago</Link>
          </Button>
        </div>
      </div>

      {summary.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay saldos de crédito pendientes.</p>
      ) : (
        <div className="space-y-2">
          {summary.map((s) => (
            <Link
              key={s.clientId}
              href={`/clientes/${s.clientId}`}
              className="flex items-center justify-between rounded-md border border-border bg-card p-3 text-sm hover:bg-muted/50"
            >
              <span className="font-medium">{s.clientName}</span>
              <span className="text-muted-foreground">
                Límite: {s.creditLimit != null ? formatCurrency(s.creditLimit) : "—"}
              </span>
              <span className="font-medium">{formatCurrency(s.balance)}</span>
              <Badge variant={s.overdueDays > 15 ? "destructive" : s.overdueDays > 0 ? "outline" : "secondary"}>
                {s.overdueDays > 0 ? `${s.overdueDays} días` : "Al día"}
              </Badge>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
