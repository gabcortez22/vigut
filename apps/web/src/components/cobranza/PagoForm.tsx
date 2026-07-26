"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PAYMENT_METHODS, type CreatePaymentInput } from "@vigut/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { registerPayment } from "@/lib/actions/cobranza";

const METHOD_LABELS: Record<string, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  credito: "Crédito",
  credito_aplicado: "Aplicado a crédito",
  no_aplica: "No aplica",
};

export function PagoForm({ clients }: { clients: { id: string; name: string }[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [amount, setAmount] = useState<number | undefined>();
  const [method, setMethod] = useState<CreatePaymentInput["method"]>("credito_aplicado");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!amount || amount <= 0) {
      toast.error("Ingresa un monto válido");
      return;
    }
    setLoading(true);
    const result = await registerPayment({ clientId, amount, method });
    setLoading(false);

    if (!result.data) {
      toast.error(result.error ?? "No se pudo registrar el pago");
      return;
    }
    toast.success("Pago registrado");
    router.push("/cobranza");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div className="space-y-2">
        <Label>Cliente</Label>
        <Select value={clientId} onValueChange={setClientId}>
          <SelectTrigger>
            <SelectValue placeholder="Selecciona un cliente" />
          </SelectTrigger>
          <SelectContent>
            {clients.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="amount">Monto</Label>
        <Input
          id="amount"
          type="number"
          min={0.01}
          step="0.01"
          required
          value={amount ?? ""}
          onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>
      <div className="space-y-2">
        <Label>Método</Label>
        <Select value={method} onValueChange={(v) => setMethod(v as CreatePaymentInput["method"])}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_METHODS.filter((m) => m !== "no_aplica").map((m) => (
              <SelectItem key={m} value={m}>
                {METHOD_LABELS[m]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Registrando..." : "Registrar pago"}
      </Button>
    </form>
  );
}
