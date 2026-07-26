import { headers } from "next/headers";
import { Webhook } from "svix";
import { prisma } from "@vigut/db";
import type { WebhookEvent } from "@clerk/nextjs/server";

// Sincroniza usuarios de Clerk hacia la tabla local `users`.
// El admin sigue asignando roles desde /usuarios despues de que el usuario
// se cree aca — este webhook solo garantiza que exista la fila base.
export async function POST(req: Request) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return new Response("CLERK_WEBHOOK_SECRET no configurado", { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response("Faltan headers de svix", { status: 400 });
  }

  const body = await req.text();
  const wh = new Webhook(webhookSecret);

  let event: WebhookEvent;
  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch {
    return new Response("Firma invalida", { status: 400 });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const { id, email_addresses, first_name, last_name, phone_numbers } = event.data;
    const email = email_addresses[0]?.email_address;
    if (!email) {
      return new Response("El usuario no tiene email", { status: 400 });
    }
    const name = [first_name, last_name].filter(Boolean).join(" ") || email;

    await prisma.user.upsert({
      where: { clerkId: id },
      update: { name, email, phone: phone_numbers[0]?.phone_number },
      create: { clerkId: id, name, email, phone: phone_numbers[0]?.phone_number },
    });
  }

  if (event.type === "user.deleted" && event.data.id) {
    // Desactivar, no borrar: preserva integridad referencial con pedidos/entregas/auditoria.
    await prisma.user
      .update({ where: { clerkId: event.data.id }, data: { active: false } })
      .catch(() => undefined);
  }

  return new Response("OK", { status: 200 });
}
