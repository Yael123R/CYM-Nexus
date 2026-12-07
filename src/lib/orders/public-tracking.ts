import { OrderStatus, OrderType } from "@/generated/prisma/enums";

import {
  getOrderStatusKey,
  getOrderStatusTone,
  type OrderStatusKey,
  type OrderStatusTone,
} from "./order-status";
import type { PublicOrder } from "./public-order";

export type PublicTrackingTypeKey = "service" | "guarantee" | "unknown";

export type PublicTrackingStatusKey = OrderStatusKey;

export type PublicTrackingView = {
  orderNumber: number;
  type: OrderType;
  status: OrderStatus;
  receivedAt: Date;
  statusUpdatedAt: Date;
  equipmentName: string;
  equipmentBrand: string | null;
  equipmentModel: string | null;
  reportedIssue: string;
};

export function buildPublicTrackingView(
  order: PublicOrder | null,
): PublicTrackingView | null {
  if (!order) {
    return null;
  }

  return {
    orderNumber: order.correlativo,
    type: order.type,
    status: order.status,
    receivedAt: order.receivedAt,
    statusUpdatedAt: order.statusUpdatedAt,
    equipmentName: order.equipmentName,
    equipmentBrand: order.equipmentBrand,
    equipmentModel: order.equipmentModel,
    reportedIssue: order.reportedIssue,
  };
}

export function getPublicTrackingTypeKey(
  type: OrderType,
): PublicTrackingTypeKey {
  if (type === OrderType.SERVICIO_TECNICO) {
    return "service";
  }

  if (type === OrderType.GARANTIA_RMA) {
    return "guarantee";
  }

  return "unknown";
}

export function getPublicTrackingStatusKey(
  status: OrderStatus,
): PublicTrackingStatusKey {
  return getOrderStatusKey(status);
}

export function getPublicTrackingStatusTone(
  status: OrderStatus,
): OrderStatusTone {
  return getOrderStatusTone(status);
}
