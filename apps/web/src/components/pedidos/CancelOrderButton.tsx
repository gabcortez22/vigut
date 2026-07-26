"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cancelOrder } from "@/lib/actions/pedidos";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleCancel() {
    if (!confirm("¿Cancelar este pedido?")) return;
    setLoading(true);
    const result = await cancelOrder(orderId);
    setLoading(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Pedido cancelado");
    router.refresh();
  }

  return (
    <Button variant="destructive" onClick={handleCancel} disabled={loading}>
      {loading ? "Cancelando..." : "Cancelar pedido"}
    </Button>
  );
}
