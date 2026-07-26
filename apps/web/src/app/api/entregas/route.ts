import { NextResponse } from "next/server";
import { prisma } from "@vigut/db";
import { createDeliverySchema, type ApiResponse } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";
import { logAction } from "@/lib/audit";

// Consumido por la app movil. Idempotente via idempotencyKey: la cola offline
// puede reintentar este POST sin riesgo de duplicar la entrega, el stock o el cobro.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "repartidor")) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autorizado" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createDeliverySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<ApiResponse<never>>(
      { error: parsed.error.issues[0]?.message ?? "Datos invalidos" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const existing = await prisma.delivery.findUnique({ where: { idempotencyKey: data.idempotencyKey } });
  if (existing) {
    return NextResponse.json<ApiResponse<{ id: string }>>({ data: { id: existing.id } });
  }

  const order = await prisma.order.findUnique({
    where: { id: data.orderId },
    include: { items: { include: { product: true } } },
  });
  if (!order) {
    return NextResponse.json<ApiResponse<never>>({ error: "Pedido no encontrado" }, { status: 404 });
  }

  const routeOrder = await prisma.routeOrder.findFirst({
    where: { orderId: data.orderId, routeId: data.routeId },
    include: { route: true },
  });
  if (!routeOrder || routeOrder.route.driverId !== user.id) {
    return NextResponse.json<ApiResponse<never>>({ error: "Esta ruta no te pertenece" }, { status: 403 });
  }
  if (order.status === "entregado") {
    return NextResponse.json<ApiResponse<never>>({ error: "Este pedido ya fue entregado" }, { status: 409 });
  }

  const delivery = await prisma.$transaction(async (tx) => {
    const delivery = await tx.delivery.create({
      data: {
        orderId: data.orderId,
        routeId: data.routeId,
        driverId: user.id,
        deliveredAt: new Date(),
        lat: data.lat,
        lng: data.lng,
        paymentCollected: data.paymentCollected,
        paymentMethod: data.paymentMethod,
        envasesRetornados: data.envasesRetornados,
        notes: data.notes,
        idempotencyKey: data.idempotencyKey,
      },
    });

    await tx.order.update({ where: { id: data.orderId }, data: { status: "entregado" } });
    await tx.routeOrder.update({ where: { id: routeOrder.id }, data: { stopStatus: "entregado" } });

    await tx.stockMovement.createMany({
      data: order.items.map((item) => ({
        productId: item.productId,
        type: "entrega" as const,
        quantity: item.quantity,
        driverId: user.id,
        routeId: data.routeId,
        orderId: data.orderId,
        createdBy: user.id,
      })),
    });

    const returnableItems = order.items.filter((item) => item.product.returnable);
    for (const [index, item] of returnableItems.entries()) {
      await tx.envaseMovement.create({
        data: {
          clientId: order.clientId,
          deliveryId: delivery.id,
          productId: item.productId,
          deliveredQty: item.returnableQty,
          returnedQty: index === 0 ? data.envasesRetornados : 0,
        },
      });
    }

    if (data.paymentCollected > 0) {
      await tx.payment.create({
        data: {
          clientId: order.clientId,
          orderId: order.id,
          deliveryId: delivery.id,
          amount: data.paymentCollected,
          method: data.paymentMethod === "credito" ? "credito_aplicado" : data.paymentMethod,
          collectedBy: user.id,
        },
      });

      const paidSoFar = await tx.payment.aggregate({ _sum: { amount: true }, where: { orderId: order.id } });
      const totalPaid = paidSoFar._sum.amount?.toNumber() ?? 0;
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: totalPaid >= order.total.toNumber() ? "pagado" : "parcial" },
      });
    }

    return delivery;
  });

  await logAction(user.id, "entrega.confirmada", "delivery", delivery.id, { orderId: data.orderId });

  return NextResponse.json<ApiResponse<{ id: string }>>({ data: { id: delivery.id } });
}
