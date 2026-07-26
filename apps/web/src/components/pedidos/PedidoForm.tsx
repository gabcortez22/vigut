"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { PAYMENT_TERMS, type CreateOrderInput } from "@vigut/shared";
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
import { createOrder } from "@/lib/actions/pedidos";
import { QuickCreateClienteDialog } from "@/components/clientes/QuickCreateClienteDialog";

const PAYMENT_TERMS_LABELS: Record<string, string> = {
  adelantado: "Pago adelantado",
  contra_entrega: "Contra entrega",
  credito: "Crédito",
};

type Item = { productId: string; quantity: number; unitPrice: number; returnableQty: number };

export function PedidoForm({
  clients: initialClients,
  products,
  defaultClientId,
}: {
  clients: { id: string; name: string }[];
  products: { id: string; name: string; unit: string; returnable: boolean; referencePrice: number | null }[];
  defaultClientId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState(initialClients);
  const [clientId, setClientId] = useState(defaultClientId ?? "");
  const [paymentType, setPaymentType] = useState<CreateOrderInput["paymentType"]>("contra_entrega");
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([]);

  const total = items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);

  function addItem() {
    const first = products[0];
    if (!first) return;
    setItems((prev) => [
      ...prev,
      {
        productId: first.id,
        quantity: 1,
        unitPrice: first.referencePrice ?? 0,
        returnableQty: first.returnable ? 1 : 0,
      },
    ]);
  }

  function updateItem(index: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function onProductChange(index: number, productId: string) {
    const product = products.find((p) => p.id === productId);
    updateItem(index, {
      productId,
      unitPrice: product?.referencePrice ?? 0,
      returnableQty: product?.returnable ? items[index].quantity : 0,
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!clientId) {
      toast.error("Selecciona un cliente");
      return;
    }
    if (items.length === 0) {
      toast.error("Agrega al menos un producto");
      return;
    }

    setLoading(true);
    const result = await createOrder({
      clientId,
      paymentType,
      scheduledDate,
      notes: notes || undefined,
      items,
    });
    setLoading(false);

    if (!result.data) {
      toast.error(result.error ?? "No se pudo crear el pedido");
      return;
    }
    toast.success("Pedido creado");
    router.push(`/pedidos/${result.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Cliente</Label>
            <QuickCreateClienteDialog
              onCreated={(client) => {
                setClients((prev) => [...prev, client]);
                setClientId(client.id);
              }}
            />
          </div>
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
          <Label htmlFor="scheduledDate">Fecha programada</Label>
          <Input
            id="scheduledDate"
            type="date"
            required
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Forma de pago</Label>
        <Select value={paymentType} onValueChange={(v) => setPaymentType(v as CreateOrderInput["paymentType"])}>
          <SelectTrigger className="max-w-xs">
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
        {paymentType === "credito" && (
          <p className="text-xs text-muted-foreground">
            Se validará contra el límite de crédito del cliente al guardar.
          </p>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Productos</Label>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-4 w-4" />
            Agregar producto
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Agrega al menos un producto al pedido.</p>
        ) : (
          <div className="space-y-2">
            {items.map((item, index) => {
              const product = products.find((p) => p.id === item.productId);
              return (
                <div key={index} className="grid grid-cols-12 items-end gap-2 rounded-md border border-border p-3">
                  <div className="col-span-4 space-y-1">
                    <Label className="text-xs">Producto</Label>
                    <Select value={item.productId} onValueChange={(v) => onProductChange(index, v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-xs">Cantidad</Label>
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(index, {
                          quantity: Number(e.target.value),
                          returnableQty: product?.returnable ? Number(e.target.value) : 0,
                        })
                      }
                    />
                  </div>
                  <div className="col-span-3 space-y-1">
                    <Label className="text-xs">Precio unitario</Label>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) })}
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-xs">Subtotal</Label>
                    <p className="py-2 text-sm font-medium">
                      {new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(
                        item.quantity * item.unitPrice
                      )}
                    </p>
                  </div>
                  <div className="col-span-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end text-lg font-semibold text-foreground">
          Total: {new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(total)}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notas</Label>
        <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Guardando..." : "Crear pedido"}
      </Button>
    </form>
  );
}
