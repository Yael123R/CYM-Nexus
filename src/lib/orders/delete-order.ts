import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { OrderTokenAction } from "@/generated/prisma/enums";

type LockedOrder = {
  id: string;
  trackingTokenVersion: number;
  trackingTokenRevokedAt: Date | null;
  deletedAt: Date | null;
};

export class OrderNotFoundError extends Error {
  constructor() {
    super("No se pudo completar la operación.");
    this.name = "OrderNotFoundError";
  }
}

async function lockOrder(
  transaction: Prisma.TransactionClient,
  orderId: string,
): Promise<LockedOrder | null> {
  const rows = await transaction.$queryRaw<LockedOrder[]>`
    SELECT "id", "trackingTokenVersion", "trackingTokenRevokedAt", "deletedAt"
    FROM "orders"
    WHERE "id" = ${orderId}
    FOR UPDATE
  `;

  return rows[0] ?? null;
}

export async function softDeleteOrderForActor(
  db: PrismaClient,
  orderId: string,
  actorId: string,
): Promise<{ deleted: boolean }> {
  return db.$transaction(async (transaction) => {
    const order = await lockOrder(transaction, orderId);

    if (!order || order.deletedAt !== null) {
      throw new OrderNotFoundError();
    }

    const deletedAt = new Date();
    const shouldRevokeToken = order.trackingTokenRevokedAt === null;

    const update = await transaction.order.updateMany({
      where: {
        id: orderId,
        deletedAt: null,
      },
      data: {
        deletedAt,
        deletedById: actorId,
        ...(shouldRevokeToken ? { trackingTokenRevokedAt: deletedAt } : {}),
      },
    });

    if (update.count === 0) {
      throw new OrderNotFoundError();
    }

    if (shouldRevokeToken) {
      await transaction.orderTokenAudit.create({
        data: {
          orderId,
          action: OrderTokenAction.REVOKED,
          actorId,
          tokenVersion: order.trackingTokenVersion,
        },
      });
    }

    return { deleted: true };
  });
}
