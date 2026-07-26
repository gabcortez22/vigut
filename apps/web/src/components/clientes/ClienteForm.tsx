"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CLIENT_TYPES, PAYMENT_TERMS, type CreateClientInput } from "@vigut/shared";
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
import { createClient, updateClient } from "@/lib/actions/clientes";

const CLIENT_TYPE_LABELS: Record<string, string> = {
  empresa: "Empresa",
  negocio: "Negocio local",
  persona: "Persona",
};

const PAYMENT_TERMS_LABELS: Record<string, string> = {
  adelantado: "Pago adelantado",
  contra_entrega: "Contra entrega",
  credito: "Crédito",
};

export function ClienteForm({
  clientId,
  defaultValues,
}: {
  clientId?: string;
  defaultValues?: Partial<CreateClientInput>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<CreateClientInput>({
    name: defaultValues?.name ?? "",
    type: defaultValues?.type ?? "negocio",
    taxId: defaultValues?.taxId ?? "",
    phone: defaultValues?.phone ?? "",
    address: defaultValues?.address ?? "",
    paymentTerms: defaultValues?.paymentTerms ?? "contra_entrega",
    creditLimit: defaultValues?.creditLimit,
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = clientId ? await updateClient(clientId, form) : await createClient(form);
    setLoading(false);

    if (!result.data) {
      toast.error(result.error ?? "No se pudo guardar el cliente");
      return;
    }
    toast.success(clientId ? "Cliente actualizado" : "Cliente creado");
    router.push(`/clientes/${result.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Tipo</Label>
          <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as CreateClientInput["type"] }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CLIENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {CLIENT_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="taxId">RUC / Cédula</Label>
          <Input
            id="taxId"
            value={form.taxId}
            onChange={(e) => setForm((f) => ({ ...f, taxId: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phone">Teléfono</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Dirección</Label>
          <Input
            id="address"
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Condición de pago</Label>
          <Select
            value={form.paymentTerms}
            onValueChange={(v) => setForm((f) => ({ ...f, paymentTerms: v as CreateClientInput["paymentTerms"] }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_TERMS.map((t) => (
                <SelectItem key={t} value={t}>
                  {PAYMENT_TERMS_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {form.paymentTerms === "credito" && (
          <div className="space-y-2">
            <Label htmlFor="creditLimit">Límite de crédito</Label>
            <Input
              id="creditLimit"
              type="number"
              min={0}
              step="0.01"
              value={form.creditLimit ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, creditLimit: e.target.value ? Number(e.target.value) : undefined }))
              }
            />
          </div>
        )}
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Guardando..." : clientId ? "Guardar cambios" : "Crear cliente"}
      </Button>
    </form>
  );
}
