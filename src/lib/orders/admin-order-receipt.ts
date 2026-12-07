import type { Prisma, PrismaClient } from "@/generated/prisma/client";

import type { OrderReceiptData } from "./new-order-types";
import { isValidAdminOrderId } from "./admin-order-detail";

export const adminOrderReceiptSelect = {
  correlativo: true,
  createdAt: true,
  type: true,
  purchaseDocument: true,
  clientName: true,
  clientDocument: true,
  clientWhatsapp: true,
  clientEmail: true,
  equipmentName: true,
  equipmentBrand: true,
  equipmentModel: true,
  equipmentSerial: true,
  accessories: true,
  accessoriesOther: true,
  physicalConditions: true,
  reportedIssue: true,
  observations: true,
} satisfies Prisma.OrderSelect;

export const isValidAdminOrderReceiptId = isValidAdminOrderId;

export async function getAdminOrderReceiptById(
  db: PrismaClient,
  id: string,
): Promise<OrderReceiptData | null> {
  if (!isValidAdminOrderReceiptId(id)) {
    return null;
  }

  const order = await db.order.findUnique({
    where: { id, deletedAt: null },
    select: adminOrderReceiptSelect,
  });

  if (!order) {
    return null;
  }

  return {
    ...order,
    createdAt: order.createdAt.toISOString(),
  };
}
