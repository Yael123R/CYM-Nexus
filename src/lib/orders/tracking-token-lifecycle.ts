import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { OrderTokenAction } from "@/generated/prisma/enums";
import { encryptTrackingToken } from "./tracking-token-crypto";
import { generateTrackingToken } from "./tracking-token";

type LockedOrder = {
  id: string;
  trackingTokenVersion: number;
  trackingTokenRevokedAt: Date | null;
};

export class OrderTokenNotFoundError extends Error {
  constructor() {
    super("No se pudo completar la operación.");
    this.name = "OrderTokenNotFoundError";
  }
}

export class TokenVersionConflictError extends Error {
  constructor() {
    super("La versión del token ya no está vigente.");
    this.name = "TokenVersionConflictError";
  }
}

export class InvalidExpectedVersionError extends Error {
  constructor() {
    super("La versión esperada no es válida.");
    this.name = "InvalidExpectedVersionError";
  }
}

async function lockOrder(
  transaction: Prisma.TransactionClient,
  orderId: string,
): Promise<LockedOrder | null> {
  const rows = await transaction.$queryRaw<LockedOrder[]>`
    SELECT "id", "trackingTokenVersion", "trackingTokenRevokedAt"
    FROM "orders"
    WHERE "id" = ${orderId}
    FOR UPDATE
  `;

  return rows[0] ?? null;
}

export async function revokeTrackingTokenForActor(
  db: PrismaClient,
  orderId: string,
  actorId: string,
): Promise<{ revoked: boolean }> {
  return db.$transaction(async (transaction) => {
    const order = await lockOrder(transaction, orderId);

    if (!order) {
      throw new OrderTokenNotFoundError();
    }

    if (order.trackingTokenRevokedAt !== null) {
      return { revoked: false };
    }

    const update = await transaction.order.updateMany({
      where: {
        id: orderId,
        trackingTokenRevokedAt: null,
      },
      data: {
        trackingTokenRevokedAt: new Date(),
      },
    });

    if (update.count === 0) {
      return { revoked: false };
    }

    await transaction.orderTokenAudit.create({
      data: {
        orderId,
        action: OrderTokenAction.REVOKED,
        actorId,
        tokenVersion: order.trackingTokenVersion,
      },
    });

    return { revoked: true };
  });
}

export async function regenerateTrackingTokenForActor(
  db: PrismaClient,
  orderId: string,
  actorId: string,
  expectedVersion: number,
): Promise<{ trackingToken: string }> {
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    throw new InvalidExpectedVersionError();
  }

  return db.$transaction(async (transaction) => {
    const order = await lockOrder(transaction, orderId);

    if (!order) {
      throw new OrderTokenNotFoundError();
    }

    if (order.trackingTokenVersion !== expectedVersion) {
      throw new TokenVersionConflictError();
    }

    const nextVersion = order.trackingTokenVersion + 1;
    const { token, hash } = generateTrackingToken();

    const update = await transaction.order.updateMany({
      where: {
        id: orderId,
        trackingTokenVersion: expectedVersion,
      },
      data: {
        trackingTokenHash: hash,
        trackingTokenEncrypted: encryptTrackingToken(token),
        trackingTokenVersion: nextVersion,
        trackingTokenRevokedAt: null,
      },
    });

    if (update.count === 0) {
      throw new TokenVersionConflictError();
    }

    await transaction.orderTokenAudit.create({
      data: {
        orderId,
        action: OrderTokenAction.REGENERATED,
        actorId,
        tokenVersion: nextVersion,
      },
    });

    return { trackingToken: token };
  });
}
