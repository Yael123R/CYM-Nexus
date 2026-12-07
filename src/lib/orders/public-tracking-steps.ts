import { OrderStatus, OrderType } from "@/generated/prisma/enums";

export type PublicTrackingStepKey =
  | "received"
  | "diagnosis"
  | "repair"
  | "guaranteeEvaluation"
  | "sentToSta"
  | "readyForPickup"
  | "delivered";

export type PublicTrackingStepState =
  | "completed"
  | "current"
  | "pending"
  | "attention";

export type PublicTrackingStep = {
  key: PublicTrackingStepKey;
  state: PublicTrackingStepState;
};

export type PublicTrackingSteps = {
  stepKeys: PublicTrackingStepKey[];
  steps: PublicTrackingStep[];
  currentIndex: number;
  attention: boolean;
};

export type PublicTrackingNextStepKey =
  | "diagnosis"
  | "repair"
  | "guaranteeEvaluation"
  | "sentToSta"
  | "readyForPickup"
  | "delivered"
  | "review"
  | "contact";

const serviceSteps: PublicTrackingStepKey[] = [
  "received",
  "diagnosis",
  "repair",
  "readyForPickup",
  "delivered",
];

const guaranteeSteps: PublicTrackingStepKey[] = [
  "received",
  "guaranteeEvaluation",
  "sentToSta",
  "readyForPickup",
  "delivered",
];

const statusIndexByType: Partial<
  Record<OrderType, Partial<Record<OrderStatus, number>>>
> = {
  [OrderType.SERVICIO_TECNICO]: {
    [OrderStatus.INGRESADO]: 0,
    [OrderStatus.EN_DIAGNOSTICO]: 1,
    [OrderStatus.EN_REPARACION]: 2,
    [OrderStatus.LISTO_PARA_ENTREGA]: 3,
    [OrderStatus.ENTREGADO]: 4,
  },
  [OrderType.GARANTIA_RMA]: {
    [OrderStatus.INGRESADO_GARANTIA]: 0,
    [OrderStatus.EVALUACION_GARANTIA]: 1,
    [OrderStatus.ENVIADO_A_STA]: 2,
    [OrderStatus.LISTO_ENTREGA_GARANTIA]: 3,
    [OrderStatus.ENTREGADO]: 4,
  },
};

const nextStepByStatus: Partial<Record<OrderStatus, PublicTrackingNextStepKey>> =
  {
    [OrderStatus.INGRESADO]: "diagnosis",
    [OrderStatus.EN_DIAGNOSTICO]: "repair",
    [OrderStatus.EN_REPARACION]: "review",
    [OrderStatus.LISTO_PARA_ENTREGA]: "readyForPickup",
    [OrderStatus.ENTREGADO]: "delivered",
    [OrderStatus.INGRESADO_GARANTIA]: "guaranteeEvaluation",
    [OrderStatus.EVALUACION_GARANTIA]: "review",
    [OrderStatus.ENVIADO_A_STA]: "sentToSta",
    [OrderStatus.LISTO_ENTREGA_GARANTIA]: "readyForPickup",
  };

export function getPublicTrackingStepKeys(
  type: OrderType,
): PublicTrackingStepKey[] {
  if (type === OrderType.SERVICIO_TECNICO) {
    return [...serviceSteps];
  }

  if (type === OrderType.GARANTIA_RMA) {
    return [...guaranteeSteps];
  }

  return [];
}

function getCurrentIndex(type: OrderType, status: OrderStatus): number {
  return statusIndexByType[type]?.[status] ?? -1;
}

export function buildPublicTrackingSteps(
  type: OrderType,
  status: OrderStatus,
): PublicTrackingSteps {
  const stepKeys = getPublicTrackingStepKeys(type);

  if (stepKeys.length === 0) {
    return {
      stepKeys,
      steps: [],
      currentIndex: -1,
      attention: true,
    };
  }

  const currentIndex = getCurrentIndex(type, status);
  const attention = currentIndex === -1;

  return {
    stepKeys,
    currentIndex,
    attention,
    steps: stepKeys.map((key, index) => {
      if (attention) {
        return {
          key,
          state: index === 0 ? "attention" : "pending",
        };
      }

      if (index < currentIndex) {
        return { key, state: "completed" };
      }

      if (index === currentIndex) {
        return { key, state: "current" };
      }

      return { key, state: "pending" };
    }),
  };
}

export function getPublicTrackingNextStepKey(
  type: OrderType,
  status: OrderStatus,
): PublicTrackingNextStepKey {
  if (type !== OrderType.SERVICIO_TECNICO && type !== OrderType.GARANTIA_RMA) {
    return "contact";
  }

  return nextStepByStatus[status] ?? "review";
}
