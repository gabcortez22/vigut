import { auth } from "@clerk/nextjs/server";
import { prisma } from "@vigut/db";
import type { CurrentUser } from "./permissions";

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const { userId } = await auth();
  console.log("[getCurrentUser] auth() userId:", userId);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: { roles: { include: { role: true } } },
  });
  console.log("[getCurrentUser] db lookup:", user ? { id: user.id, active: user.active } : null);
  if (!user || !user.active) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    roles: user.roles.map((ur) => ur.role.name) as CurrentUser["roles"],
  };
}
