import { prisma } from "@vigut/db";
import type { Prisma } from "@vigut/db";

export function logAction(
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: Prisma.InputJsonValue
) {
  return prisma.auditLog.create({
    data: { userId, action, entityType, entityId, metadata },
  });
}
