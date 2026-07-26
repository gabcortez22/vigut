"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@vigut/db";
import { createRouteSchema, type ApiResponse, type CreateRouteInput } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { logAction } from "@/lib/audit";

export async function createRoute(input: CreateRouteInput): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canAccess(user, "despacho")) {
    return { error: "No tienes permiso para armar rutas" };
  }

  const parsed = createRouteSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }
  const data = parsed.data;

  const driver = await prisma.user.findUnique({ where: { id: data.driverId }, include: { roles: { include: { role: true } } } });
  if (!driver || !driver.roles.some((r) => r.role.name === "repartidor")) {
    return { error: "El usuario seleccionado no tiene rol de repartidor" };
  }

  const orders = await prisma.order.findMany({
    where: { id: { in: data.orderIds } },
    include: { items: true },
  });
  if (orders.length !== data.orderIds.length) {
    return { error: "Alguno de los pedidos ya no existe" };
  }
  const notPending = orders.find((o) => o.status !== "pendiente");
  if (notPending) {
    return { error: `El pedido ${notPending.code} ya no está pendiente de ruta` };
  }

  // Suma cantidades por producto para registrar la salida de bodega en un solo movimiento por producto.
  const quantityByProduct = new Map<string, number>();
  for (const order of orders) {
    for (const item of order.items) {
      quantityByProduct.set(item.productId, (quantityByProduct.get(item.productId) ?? 0) + item.quantity);
    }
  }

  const route = await prisma.$transaction(async (tx) => {
    const route = await tx.route.create({
      data: {
        date: new Date(data.date),
        driverId: data.driverId,
        zone: data.zone,
        createdBy: user.id,
      },
    });

    await tx.routeOrder.createMany({
      data: data.orderIds.map((orderId, index) => ({
        routeId: route.id,
        orderId,
        sequence: index + 1,
      })),
    });

    await tx.order.updateMany({
      where: { id: { in: data.orderIds } },
      data: { status: "asignado" },
    });

    await tx.stockMovement.createMany({
      data: Array.from(quantityByProduct.entries()).map(([productId, quantity]) => ({
        productId,
        type: "salida_camion" as const,
        quantity,
        driverId: data.driverId,
        routeId: route.id,
        createdBy: user.id,
      })),
    });

    return route;
  });

  await logAction(user.id, "ruta.creada", "route", route.id, { orderIds: data.orderIds, driverId: data.driverId });
  revalidatePath("/despacho");
  revalidatePath("/despacho/rutas");
  revalidatePath("/stock");
  for (const orderId of data.orderIds) revalidatePath(`/pedidos/${orderId}`);

  return { data: { id: route.id } };
}
