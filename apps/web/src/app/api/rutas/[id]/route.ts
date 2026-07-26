import { NextResponse } from "next/server";
import { prisma } from "@vigut/db";
import type { ApiResponse } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autenticado" }, { status: 401 });
  }

  const route = await prisma.route.findUnique({
    where: { id },
    include: {
      driver: { select: { id: true, name: true } },
      routeOrders: {
        orderBy: { sequence: "asc" },
        include: { order: { include: { client: true, items: { include: { product: true } } } } },
      },
    },
  });

  if (!route) {
    return NextResponse.json<ApiResponse<never>>({ error: "Ruta no encontrada" }, { status: 404 });
  }
  if (route.driverId !== user.id && !hasRole(user, "admin", "despacho")) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autorizado" }, { status: 403 });
  }

  return NextResponse.json<ApiResponse<typeof route>>({ data: route });
}
