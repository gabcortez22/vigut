"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@vigut/db";
import type { ApiResponse } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { registerEntradaBodega } from "@/lib/stock";
import { logAction } from "@/lib/audit";

export async function addWarehouseStock(productId: string, quantity: number): Promise<ApiResponse<{ ok: true }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "stock")) {
    return { error: "No tienes permiso para registrar stock" };
  }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { error: "La cantidad debe ser mayor a cero" };
  }

  await registerEntradaBodega(productId, Math.round(quantity), user.id);
  await logAction(user.id, "stock.entrada_bodega", "product", productId, { quantity });
  revalidatePath("/stock");
  revalidatePath("/stock/movimientos");

  return { data: { ok: true } };
}
