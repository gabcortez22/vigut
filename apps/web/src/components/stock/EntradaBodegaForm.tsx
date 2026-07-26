"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addWarehouseStock } from "@/lib/actions/stock";

export function EntradaBodegaForm({ products }: { products: { id: string; name: string }[] }) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await addWarehouseStock(productId, quantity);
    setLoading(false);
    if (!result.data) {
      toast.error(result.error ?? "No se pudo registrar la entrada");
      return;
    }
    toast.success("Entrada de bodega registrada");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-card p-4">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Producto</label>
        <Select value={productId} onValueChange={setProductId}>
          <SelectTrigger className="w-56">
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
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Cantidad</label>
        <Input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-32"
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Registrando..." : "Registrar entrada"}
      </Button>
    </form>
  );
}
