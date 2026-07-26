"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LocateFixed, MapPin, X } from "lucide-react";
import { CLIENT_TYPES, type CreateClientInput } from "@vigut/shared";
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

export function ClienteForm({
  clientId,
  defaultValues,
}: {
  clientId?: string;
  defaultValues?: Partial<CreateClientInput>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [form, setForm] = useState<CreateClientInput>({
    name: defaultValues?.name ?? "",
    type: defaultValues?.type ?? "negocio",
    taxId: defaultValues?.taxId ?? "",
    phone: defaultValues?.phone ?? "",
    address: defaultValues?.address ?? "",
    creditLimit: defaultValues?.creditLimit,
    lat: defaultValues?.lat,
    lng: defaultValues?.lng,
  });

  function captureLocation() {
    if (!("geolocation" in navigator)) {
      toast.error("Tu navegador no soporta geolocalización");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((f) => ({ ...f, lat: position.coords.latitude, lng: position.coords.longitude }));
        setLocating(false);
      },
      (err) => {
        toast.error(err.code === err.PERMISSION_DENIED ? "Diste permiso denegado para la ubicación" : "No se pudo obtener la ubicación");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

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

      <div className="space-y-2">
        <Label>Ubicación GPS</Label>
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={captureLocation} disabled={locating}>
            <LocateFixed className="h-4 w-4" />
            {locating ? "Obteniendo ubicación..." : "Capturar ubicación actual"}
          </Button>
          {form.lat != null && form.lng != null && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              <a
                href={`https://maps.google.com/?q=${form.lat},${form.lng}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                {form.lat.toFixed(5)}, {form.lng.toFixed(5)}
              </a>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, lat: undefined, lng: undefined }))}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Captúrala estando en el sitio del cliente — se usa para planificar las rutas de reparto.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="creditLimit">Límite de crédito</Label>
        <Input
          id="creditLimit"
          type="number"
          min={0}
          step="0.01"
          placeholder="Déjalo vacío si este cliente nunca compra a crédito"
          value={form.creditLimit ?? ""}
          onChange={(e) =>
            setForm((f) => ({ ...f, creditLimit: e.target.value ? Number(e.target.value) : undefined }))
          }
        />
        <p className="text-xs text-muted-foreground">
          La forma de pago (adelantado, contra entrega o crédito) se elige en cada pedido, no aquí. Este límite
          solo aplica cuando un pedido de este cliente se marca como crédito.
        </p>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "Guardando..." : clientId ? "Guardar cambios" : "Crear cliente"}
      </Button>
    </form>
  );
}
