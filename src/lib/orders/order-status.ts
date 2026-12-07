import { OrderStatus, OrderType } from "@/generated/prisma/enums";

export type OrderStatusKey =
  | "received"
  | "inDiagnosis"
  | "inRepair"
  | "readyForPickup"
  | "delivered"
  | "receivedGuarantee"
  | "guaranteeEvaluation"
  | "sentToSta"
  | "readyGuaranteeDelivery"
  | "unknown";

export type OrderStatusTone =
  | "pending"
  | "progress"
  | "action"
  | "completed";

const STATUS_KEYS: Record<OrderStatus, OrderStatusKey> = {
  [OrderStatus.INGRESADO]: "received",
  [OrderStatus.EN_DIAGNOSTICO]: "inDiagnosis",
  [OrderStatus.EN_REPARACION]: "inRepair",
  [OrderStatus.LISTO_PARA_ENTREGA]: "readyForPickup",
  [OrderStatus.ENTREGADO]: "delivered",
  [OrderStatus.INGRESADO_GARANTIA]: "receivedGuarantee",
  [OrderStatus.EVALUACION_GARANTIA]: "guaranteeEvaluation",
  [OrderStatus.ENVIADO_A_STA]: "sentToSta",
  [OrderStatus.LISTO_ENTREGA_GARANTIA]: "readyGuaranteeDelivery",
};

const STATUS_TONES: Record<OrderStatus, OrderStatusTone> = {
  [OrderStatus.INGRESADO]: "pending",
  [OrderStatus.EN_DIAGNOSTICO]: "progress",
  [OrderStatus.EN_REPARACION]: "progress",
  [OrderStatus.LISTO_PARA_ENTREGA]: "action",
  [OrderStatus.ENTREGADO]: "completed",
  [OrderStatus.INGRESADO_GARANTIA]: "pending",
  [OrderStatus.EVALUACION_GARANTIA]: "progress",
  [OrderStatus.ENVIADO_A_STA]: "progress",
  [OrderStatus.LISTO_ENTREGA_GARANTIA]: "action",
};

export const ORDER_STATUS_TRANSITIONS: Record<
  OrderType,
  readonly OrderStatus[]
> = {
  [OrderType.SERVICIO_TECNICO]: [
    OrderStatus.INGRESADO,
    OrderStatus.EN_DIAGNOSTICO,
    OrderStatus.EN_REPARACION,
    OrderStatus.LISTO_PARA_ENTREGA,
    OrderStatus.ENTREGADO,
  ],
  [OrderType.GARANTIA_RMA]: [
    OrderStatus.INGRESADO_GARANTIA,
    OrderStatus.EVALUACION_GARANTIA,
    OrderStatus.ENVIADO_A_STA,
    OrderStatus.LISTO_ENTREGA_GARANTIA,
    OrderStatus.ENTREGADO,
  ],
};

export const ORDER_STATUS_FILTER_OPTIONS: readonly OrderStatus[] = [
  OrderStatus.INGRESADO,
  OrderStatus.EN_DIAGNOSTICO,
  OrderStatus.EN_REPARACION,
  OrderStatus.LISTO_PARA_ENTREGA,
  OrderStatus.ENTREGADO,
  OrderStatus.INGRESADO_GARANTIA,
  OrderStatus.EVALUACION_GARANTIA,
  OrderStatus.ENVIADO_A_STA,
  OrderStatus.LISTO_ENTREGA_GARANTIA,
];

export const TERMINAL_ORDER_STATUS = OrderStatus.ENTREGADO;

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (Object.values(OrderStatus) as string[]).includes(value)
  );
}

export function getOrderStatusKey(status: OrderStatus): OrderStatusKey {
  return STATUS_KEYS[status] ?? "unknown";
}

export function getOrderStatusTone(status: OrderStatus): OrderStatusTone {
  return STATUS_TONES[status] ?? "action";
}

export function getOrderStatusSequence(
  type: OrderType,
): readonly OrderStatus[] | null {
  return ORDER_STATUS_TRANSITIONS[type] ?? null;
}

export function isOrderStatusForType(
  type: OrderType,
  status: OrderStatus,
): boolean {
  return getOrderStatusSequence(type)?.includes(status) ?? false;
}

export function getNextOrderStatus(
  type: OrderType,
  status: OrderStatus,
): OrderStatus | null {
  const sequence = getOrderStatusSequence(type);

  if (!sequence) {
    return null;
  }

  const index = sequence.indexOf(status);

  if (index === -1 || index === sequence.length - 1) {
    return null;
  }

  return sequence[index + 1] ?? null;
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return status === TERMINAL_ORDER_STATUS;
}
