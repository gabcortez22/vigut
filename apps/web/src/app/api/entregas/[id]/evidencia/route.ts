import { NextResponse } from "next/server";
import { prisma } from "@vigut/db";
import type { ApiResponse } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { uploadEvidencePhoto } from "@/lib/supabaseStorage";

// Una llamada por foto: si una falla, no bloquea la confirmacion de la entrega
// (que ya se guardo en POST /api/entregas).
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autenticado" }, { status: 401 });
  }

  const delivery = await prisma.delivery.findUnique({ where: { id } });
  if (!delivery) {
    return NextResponse.json<ApiResponse<never>>({ error: "Entrega no encontrada" }, { status: 404 });
  }
  if (delivery.driverId !== user.id) {
    return NextResponse.json<ApiResponse<never>>({ error: "No autorizado" }, { status: 403 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("photo");
  if (!file || !(file instanceof File)) {
    return NextResponse.json<ApiResponse<never>>({ error: "Falta el archivo 'photo'" }, { status: 400 });
  }

  let photoUrl: string;
  try {
    photoUrl = await uploadEvidencePhoto(id, file);
  } catch (err) {
    const message = err instanceof Error ? err.message : "No se pudo subir la foto";
    return NextResponse.json<ApiResponse<never>>({ error: message }, { status: 500 });
  }

  const evidence = await prisma.deliveryEvidence.create({ data: { deliveryId: id, photoUrl } });

  return NextResponse.json<ApiResponse<{ id: string; photoUrl: string }>>({
    data: { id: evidence.id, photoUrl },
  });
}
