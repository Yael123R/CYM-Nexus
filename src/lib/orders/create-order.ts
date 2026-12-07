import type { Order, PrismaClient } from "@/generated/prisma/client";
import { OrderTokenAction } from "@/generated/prisma/enums";
import { getInitialStatus, validateCreateOrderInput } from "./order-validation";
import { encryptTrackingToken } from "./tracking-token-crypto";
import { generateTrackingToken } from "./tracking-token";

export type CreateOrderResult = {
  order: Order;
  trackingToken: string;
};

export async function createOrder(
  db: PrismaClient,
  actorId: string,
  input: unknown,
): Promise<CreateOrderResult> {
  const data = validateCreateOrderInput(input);
  const status = getInitialStatus(data.type);
  const { token, hash } = generateTrackingToken();

  const order = await db.$transaction(async (transaction) => {
    const created = await transaction.order.create({
      data: {
        ...data,
        status,
        createdById: actorId,
        trackingTokenHash: hash,
        trackingTokenEncrypted: encryptTrackingToken(token),
      },
    });

    await transaction.orderTokenAudit.create({
      data: {
        orderId: created.id,
        action: OrderTokenAction.GENERATED,
        actorId,
        tokenVersion: created.trackingTokenVersion,
      },
    });

    return created;
  });

  return {
    order,
    trackingToken: token,
  };
}
