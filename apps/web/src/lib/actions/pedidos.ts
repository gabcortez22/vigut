"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@vigut/db";
import { prisma } from "@vigut/db";
import { createOrderSchema, type ApiResponse, type CreateOrderInput } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, scopedToOwnClients } from "@/lib/permissions";
import { wouldExceedCreditLimit } from "@/lib/credito";
import { logAction } from "@/lib/audit";

async function nextOrderCode() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const count = await prisma.order.count();
    const code = `PED-${String(count + 1 + attempt).padStart(4, "0")}`;
    const exists = await prisma.order.findUnique({ where: { code } });
    if (!exists) return code;
  }
  return `PED-${Date.now()}`;
}

export async function createOrder(input: CreateOrderInput): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "pedidos")) {
    return { error: "No tienes permiso para crear pedidos" };
  }

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }
  const data = parsed.data;

  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client || client.deletedAt) {
    return { error: "Cliente no encontrado" };
  }
  if (scopedToOwnClients(user) && client.sellerId !== user.id) {
    return { error: "Este cliente pertenece a otro vendedor" };
  }

  const total = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  if (data.paymentType === "credito") {
    const exceeds = await wouldExceedCreditLimit(data.clientId, total);
    if (exceeds) {
      return { error: "Este pedido supera el límite de crédito del cliente" };
    }
  }

  const code = await nextOrderCode();

  const order = await prisma.order.create({
    data: {
      code,
      clientId: data.clientId,
      sellerId: user.id,
      paymentType: data.paymentType,
      scheduledDate: new Date(data.scheduledDate),
      notes: data.notes,
      total: new Prisma.Decimal(total),
      items: {
        create: data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: new Prisma.Decimal(item.unitPrice),
          returnableQty: item.returnableQty,
        })),
      },
    },
  });

  await logAction(user.id, "pedido.creado", "order", order.id, { code, total });
  revalidatePath("/pedidos");
  revalidatePath(`/clientes/${data.clientId}`);

  return { data: { id: order.id } };
}

export async function cancelOrder(orderId: string): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "pedidos")) {
    return { error: "No tienes permiso para cancelar pedidos" };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "Pedido no encontrado" };
  if (order.status === "entregado") return { error: "No se puede cancelar un pedido ya entregado" };
  if (scopedToOwnClients(user) && order.sellerId !== user.id) {
    return { error: "Este pedido pertenece a otro vendedor" };
  }

  await prisma.order.update({ where: { id: orderId }, data: { status: "cancelado" } });
  await logAction(user.id, "pedido.cancelado", "order", orderId);
  revalidatePath("/pedidos");
  revalidatePath(`/pedidos/${orderId}`);

  return { data: { id: orderId } };
}
