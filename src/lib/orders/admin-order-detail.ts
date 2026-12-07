import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { OrderStatus } from "@/generated/prisma/enums";

export type AdminOrderDetail = {
  id: string;
  correlativo: number;
  type: "SERVICIO_TECNICO" | "GARANTIA_RMA";
  status: OrderStatus;
  statusUpdatedAt: Date;
  purchaseDocument: string | null;
  clientName: string;
  clientDocument: string;
  clientWhatsapp: string;
  clientEmail: string | null;
  equipmentName: string;
  equipmentBrand: string | null;
  equipmentModel: string | null;
  equipmentSerial: string | null;
  accessories: Array<"CHARGER_CABLE" | "BATTERY" | "CASE_BAG" | "BOX">;
  accessoriesOther: string | null;
  physicalConditions: Array<
    "GOOD" | "SCRATCHES" | "DENTS_CRACKS" | "MISSING_PARTS"
  >;
  reportedIssue: string;
  observations: string | null;
  createdAt: Date;
  trackingTokenVersion: number;
  trackingTokenRevokedAt: Date | null;
  createdByName: string;
};

export const adminOrderDetailSelect = {
  id: true,
  correlativo: true,
  type: true,
  status: true,
  statusUpdatedAt: true,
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
  createdAt: true,
  trackingTokenVersion: true,
  trackingTokenRevokedAt: true,
  createdBy: {
    select: {
      name: true,
    },
  },
} satisfies Prisma.OrderSelect;

export function isValidAdminOrderId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

export async function getAdminOrderDetailById(
  db: PrismaClient,
  id: string,
): Promise<AdminOrderDetail | null> {
  if (!isValidAdminOrderId(id)) {
    return null;
  }

  const order = await db.order.findUnique({
    where: { id, deletedAt: null },
    select: adminOrderDetailSelect,
  });

  if (!order) {
    return null;
  }

  const { createdBy, ...detail } = order;

  return {
    ...detail,
    createdByName: createdBy.name,
  };
}
