"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { CreateProductInput } from "@vigut/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProduct, updateProduct } from "@/lib/actions/productos";

export function ProductoForm({
  productId,
  defaultValues,
}: {
  productId?: string;
  defaultValues?: Partial<CreateProductInput>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<CreateProductInput>({
    name: defaultValues?.name ?? "",
    unit: defaultValues?.unit ?? "",
    returnable: defaultValues?.returnable ?? false,
    referencePrice: defaultValues?.referencePrice,
    active: defaultValues?.active ?? true,
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = productId ? await updateProduct(productId, form) : await createProduct(form);
    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success(productId ? "Producto actualizado" : "Producto creado");
    router.push("/productos");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          required
          placeholder="Botellón 20L"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="unit">Unidad</Label>
          <Input
            id="unit"
            required
            placeholder="botellón"
            value={form.unit}
            onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="referencePrice">Precio de referencia</Label>
          <Input
            id="referencePrice"
            type="number"
            min={0}
            step="0.01"
            value={form.referencePrice ?? ""}
            onChange={(e) =>
              setForm((f) => ({ ...f, referencePrice: e.target.value ? Number(e.target.value) : undefined }))
            }
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.returnable}
          onChange={(e) => setForm((f) => ({ ...f, returnable: e.target.checked }))}
          className="h-4 w-4 rounded border-input"
        />
        Requiere envase retornable
      </label>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={form.active}
          onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
          className="h-4 w-4 rounded border-input"
        />
        Activo (visible al armar pedidos)
      </label>
      <Button type="submit" disabled={loading}>
        {loading ? "Guardando..." : productId ? "Guardar cambios" : "Crear producto"}
      </Button>
    </form>
  );
}
