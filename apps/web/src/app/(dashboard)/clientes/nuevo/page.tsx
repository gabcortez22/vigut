import { ClienteForm } from "@/components/clientes/ClienteForm";

export default function NuevoClientePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Nuevo cliente</h1>
        <p className="text-sm text-muted-foreground">Empresa, negocio local o persona.</p>
      </div>
      <ClienteForm />
    </div>
  );
}
