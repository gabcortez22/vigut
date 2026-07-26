"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { GripVertical, X } from "lucide-react";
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
import { createRoute } from "@/lib/actions/rutas";

type PendingOrder = { id: string; code: string; clientName: string; total: number };
type Driver = { id: string; name: string };

export function RutaBuilder({ orders, drivers }: { orders: PendingOrder[]; drivers: Driver[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [driverId, setDriverId] = useState(drivers[0]?.id ?? "");
  const [zone, setZone] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(orderId: string) {
    setSelected((prev) => (prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]));
  }

  function move(index: number, dir: -1 | 1) {
    setSelected((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!driverId) {
      toast.error("Selecciona un repartidor");
      return;
    }
    if (selected.length === 0) {
      toast.error("Selecciona al menos un pedido");
      return;
    }

    setLoading(true);
    const result = await createRoute({ date, driverId, zone: zone || undefined, orderIds: selected });
    setLoading(false);

    if (!result.data) {
      toast.error(result.error ?? "No se pudo crear la ruta");
      return;
    }
    toast.success("Ruta creada");
    router.push(`/despacho/rutas/${result.data.id}`);
    router.refresh();
  }

  const selectedOrders = selected
    .map((id) => orders.find((o) => o.id === id))
    .filter((o): o is PendingOrder => Boolean(o));

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Fecha</Label>
            <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>Repartidor</Label>
            <Select value={driverId} onValueChange={setDriverId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un repartidor" />
              </SelectTrigger>
              <SelectContent>
                {drivers.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="zone">Zona (opcional)</Label>
          <Input id="zone" value={zone} onChange={(e) => setZone(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Pedidos pendientes</Label>
          <div className="max-h-96 space-y-1 overflow-y-auto rounded-md border border-border p-2">
            {orders.map((order) => (
              <label
                key={order.id}
                className="flex cursor-pointer items-center justify-between rounded-md p-2 text-sm hover:bg-muted"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(order.id)}
                    onChange={() => toggle(order.id)}
                    className="h-4 w-4 rounded border-input"
                  />
                  <span className="font-medium">{order.code}</span>
                  <span className="text-muted-foreground">{order.clientName}</span>
                </span>
                <span>{new Intl.NumberFormat("es", { style: "currency", currency: "USD" }).format(order.total)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Orden de la ruta ({selectedOrders.length} paradas)</Label>
        {selectedOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">Selecciona pedidos de la lista para armar el orden de entrega.</p>
        ) : (
          <ol className="space-y-1">
            {selectedOrders.map((order, index) => (
              <li
                key={order.id}
                className="flex items-center gap-2 rounded-md border border-border bg-card p-2 text-sm"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <span className="w-6 text-center font-medium text-muted-foreground">{index + 1}</span>
                <span className="flex-1">
                  {order.code} — {order.clientName}
                </span>
                <Button type="button" variant="ghost" size="icon" onClick={() => move(index, -1)}>
                  ↑
                </Button>
                <Button type="button" variant="ghost" size="icon" onClick={() => move(index, 1)}>
                  ↓
                </Button>
                <Button type="button" variant="ghost" size="icon" onClick={() => toggle(order.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ol>
        )}
        <Button type="submit" disabled={loading} className="mt-4">
          {loading ? "Creando ruta..." : "Crear ruta"}
        </Button>
      </div>
    </form>
  );
}
