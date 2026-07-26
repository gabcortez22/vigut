"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@vigut/db";
import { createPaymentSchema, type ApiResponse, type CreatePaymentInput } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { logAction } from "@/lib/audit";

export async function registerPayment(input: CreatePaymentInput): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "cobranza")) {
    return { error: "No tienes permiso para registrar pagos" };
  }

  const parsed = createPaymentSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }
  const data = parsed.data;

  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client || client.deletedAt) {
    return { error: "Cliente no encontrado" };
  }

  const payment = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        clientId: data.clientId,
        orderId: data.orderId,
        amount: data.amount,
        method: data.method,
        collectedBy: user.id,
      },
    });

    if (data.orderId) {
      const order = await tx.order.findUnique({ where: { id: data.orderId } });
      if (order) {
        const paidSoFar = await tx.payment.aggregate({
          _sum: { amount: true },
          where: { orderId: data.orderId },
        });
        const totalPaid = paidSoFar._sum.amount?.toNumber() ?? 0;
        const paymentStatus = totalPaid >= order.total.toNumber() ? "pagado" : "parcial";
        await tx.order.update({ where: { id: data.orderId }, data: { paymentStatus } });
      }
    }

    return payment;
  });

  await logAction(user.id, "pago.registrado", "payment", payment.id, { amount: data.amount, method: data.method });
  revalidatePath("/cobranza");
  revalidatePath("/cobranza/pagos");
  if (data.orderId) revalidatePath(`/pedidos/${data.orderId}`);

  return { data: { id: payment.id } };
}
