import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { OrderStatus, OrderType } from "@/generated/prisma/enums";
import { hashTrackingToken, isValidTrackingToken } from "./tracking-token";

export type PublicOrder = {
  correlativo: number;
  type: OrderType;
  status: OrderStatus;
  receivedAt: Date;
  statusUpdatedAt: Date;
  equipmentName: string;
  equipmentBrand: string | null;
  equipmentModel: string | null;
  reportedIssue: string;
};

export const publicOrderSelect = {
  correlativo: true,
  type: true,
  status: true,
  createdAt: true,
  statusUpdatedAt: true,
  equipmentName: true,
  equipmentBrand: true,
  equipmentModel: true,
  reportedIssue: true,
} satisfies Prisma.OrderSelect;

export async function getPublicOrderByToken(
  db: PrismaClient,
  token: string,
): Promise<PublicOrder | null> {
  if (!isValidTrackingToken(token)) {
    return null;
  }

  const order = await db.order.findFirst({
    where: {
      trackingTokenHash: hashTrackingToken(token),
      trackingTokenRevokedAt: null,
      deletedAt: null,
    },
    select: publicOrderSelect,
  });

  if (!order) {
    return null;
  }

  return {
    correlativo: order.correlativo,
    type: order.type,
    status: order.status,
    receivedAt: order.createdAt,
    statusUpdatedAt: order.statusUpdatedAt,
    equipmentName: order.equipmentName,
    equipmentBrand: order.equipmentBrand,
    equipmentModel: order.equipmentModel,
    reportedIssue: order.reportedIssue,
  };
}
