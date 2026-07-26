import { NextResponse } from "next/server";
import { prisma } from "@vigut/db";
import type { ApiResponse } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { hasRole } from "@/lib/permissions";

// Consumido por la app movil: GET /api/rutas?date=YYYY-MM-DD
// Un repartidor solo ve sus propias rutas del dia. Admin/despacho pueden
// pasar ?driverId= para ver las de otro repartidor.
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const requestedDriverId = searchParams.get("driverId");

  let driverId = user.id;
  if (requestedDriverId && requestedDriverId !== "me") {
    if (!hasRole(user, "admin", "despacho")) {
      return NextResponse.json<ApiResponse<never>>({ error: "No autorizado" }, { status: 403 });
    }
    driverId = requestedDriverId;
  } else if (!hasRole(user, "repartidor") && !hasRole(user, "admin", "despacho")) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autorizado" }, { status: 403 });
  }

  const routes = await prisma.route.findMany({
    where: {
      driverId,
      ...(date ? { date: new Date(date) } : {}),
    },
    include: {
      routeOrders: {
        orderBy: { sequence: "asc" },
        include: { order: { include: { client: true, items: { include: { product: true } } } } },
      },
    },
    orderBy: { date: "desc" },
  });

  return NextResponse.json<ApiResponse<typeof routes>>({ data: routes });
}
