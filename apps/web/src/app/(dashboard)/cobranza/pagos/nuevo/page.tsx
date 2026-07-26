import { redirect } from "next/navigation";
import { prisma } from "@vigut/db";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { PagoForm } from "@/components/cobranza/PagoForm";

export default async function NuevoPagoPage() {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "cobranza")) redirect("/");

  const clients = await prisma.client.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Registrar pago</h1>
      </div>
      <PagoForm clients={clients} />
    </div>
  );
}
