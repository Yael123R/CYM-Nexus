import type { PrismaClient } from "@/generated/prisma/client";
import { buildTrackingUrl } from "@/lib/app-url";
import { decryptTrackingToken } from "./tracking-token-crypto";
import { isValidTrackingToken } from "./tracking-token";
import { isValidAdminOrderReceiptId } from "./admin-order-receipt";

export async function getAdminOrderReceiptTrackingUrl(
  db: PrismaClient,
  orderId: string,
): Promise<string | null> {
  if (!isValidAdminOrderReceiptId(orderId)) {
    return null;
  }

  const order = await db.order.findUnique({
    where: {
      id: orderId,
      deletedAt: null,
    },
    select: {
      trackingTokenEncrypted: true,
      trackingTokenRevokedAt: true,
    },
  });

  if (
    !order ||
    order.trackingTokenRevokedAt !== null ||
    !order.trackingTokenEncrypted
  ) {
    return null;
  }

  const token = decryptTrackingToken(order.trackingTokenEncrypted);

  if (!isValidTrackingToken(token)) {
    throw new Error("El token de seguimiento almacenado no es válido.");
  }

  return buildTrackingUrl(token);
}