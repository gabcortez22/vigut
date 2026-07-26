"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@vigut/db";
import { createProductSchema, type ApiResponse, type CreateProductInput } from "@vigut/shared";
import { getCurrentUser } from "@/lib/auth";
import { canAccess, hasRole } from "@/lib/permissions";
import { logAction } from "@/lib/audit";

function canManageProducts(user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) {
  return hasRole(user, "admin");
}

export async function createProduct(input: CreateProductInput): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canManageProducts(user)) {
    return { error: "Solo un admin puede crear productos" };
  }

  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const product = await prisma.product.create({ data: parsed.data });
  await logAction(user.id, "producto.creado", "product", product.id);
  revalidatePath("/productos");

  return { data: { id: product.id } };
}

export async function updateProduct(
  id: string,
  input: CreateProductInput
): Promise<ApiResponse<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user || !canManageProducts(user)) {
    return { error: "Solo un admin puede editar productos" };
  }

  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  await prisma.product.update({ where: { id }, data: parsed.data });
  await logAction(user.id, "producto.editado", "product", id);
  revalidatePath("/productos");

  return { data: { id } };
}
