import { describe, expect, it } from "vitest";

import { OrderStatus, OrderType } from "@/generated/prisma/enums";

import {
  getNextOrderStatus,
  getOrderStatusKey,
  getOrderStatusSequence,
  getOrderStatusTone,
  isOrderStatus,
  isOrderStatusForType,
  isTerminalOrderStatus,
} from "./order-status";

describe("order status transitions", () => {
  it("define la secuencia completa de servicio técnico", () => {
    expect(getOrderStatusSequence(OrderType.SERVICIO_TECNICO)).toEqual([
      OrderStatus.INGRESADO,
      OrderStatus.EN_DIAGNOSTICO,
      OrderStatus.EN_REPARACION,
      OrderStatus.LISTO_PARA_ENTREGA,
      OrderStatus.ENTREGADO,
    ]);
  });

  it("define la secuencia completa de garantía RMA", () => {
    expect(getOrderStatusSequence(OrderType.GARANTIA_RMA)).toEqual([
      OrderStatus.INGRESADO_GARANTIA,
      OrderStatus.EVALUACION_GARANTIA,
      OrderStatus.ENVIADO_A_STA,
      OrderStatus.LISTO_ENTREGA_GARANTIA,
      OrderStatus.ENTREGADO,
    ]);
  });

  it.each([
    [OrderType.SERVICIO_TECNICO, OrderStatus.INGRESADO, OrderStatus.EN_DIAGNOSTICO],
    [
      OrderType.SERVICIO_TECNICO,
      OrderStatus.EN_DIAGNOSTICO,
      OrderStatus.EN_REPARACION,
    ],
    [
      OrderType.SERVICIO_TECNICO,
      OrderStatus.EN_REPARACION,
      OrderStatus.LISTO_PARA_ENTREGA,
    ],
    [
      OrderType.SERVICIO_TECNICO,
      OrderStatus.LISTO_PARA_ENTREGA,
      OrderStatus.ENTREGADO,
    ],
    [
      OrderType.GARANTIA_RMA,
      OrderStatus.INGRESADO_GARANTIA,
      OrderStatus.EVALUACION_GARANTIA,
    ],
    [
      OrderType.GARANTIA_RMA,
      OrderStatus.EVALUACION_GARANTIA,
      OrderStatus.ENVIADO_A_STA,
    ],
    [
      OrderType.GARANTIA_RMA,
      OrderStatus.ENVIADO_A_STA,
      OrderStatus.LISTO_ENTREGA_GARANTIA,
    ],
    [
      OrderType.GARANTIA_RMA,
      OrderStatus.LISTO_ENTREGA_GARANTIA,
      OrderStatus.ENTREGADO,
    ],
  ])("avanza %s desde %s hacia %s", (type, current, expected) => {
    expect(getNextOrderStatus(type, current)).toBe(expected);
  });

  it("no avanza desde ENTREGADO", () => {
    expect(
      getNextOrderStatus(OrderType.SERVICIO_TECNICO, OrderStatus.ENTREGADO),
    ).toBeNull();
    expect(
      getNextOrderStatus(OrderType.GARANTIA_RMA, OrderStatus.ENTREGADO),
    ).toBeNull();
  });

  it("rechaza estados incompatibles con el tipo", () => {
    expect(
      isOrderStatusForType(OrderType.GARANTIA_RMA, OrderStatus.INGRESADO),
    ).toBe(false);
    expect(
      isOrderStatusForType(
        OrderType.SERVICIO_TECNICO,
        OrderStatus.INGRESADO_GARANTIA,
      ),
    ).toBe(false);
    expect(
      getNextOrderStatus(OrderType.SERVICIO_TECNICO, OrderStatus.ENVIADO_A_STA),
    ).toBeNull();
  });

  it("no inventa transiciones para un tipo desconocido", () => {
    expect(
      getOrderStatusSequence("TIPO_DESCONOCIDO" as OrderType),
    ).toBeNull();
  });

  it("identifica ENTREGADO como estado final", () => {
    expect(isTerminalOrderStatus(OrderStatus.ENTREGADO)).toBe(true);
    expect(isTerminalOrderStatus(OrderStatus.LISTO_PARA_ENTREGA)).toBe(false);
  });
});

describe("order status presentation", () => {
  it.each([
    [OrderStatus.INGRESADO, "received"],
    [OrderStatus.EN_DIAGNOSTICO, "inDiagnosis"],
    [OrderStatus.EN_REPARACION, "inRepair"],
    [OrderStatus.LISTO_PARA_ENTREGA, "readyForPickup"],
    [OrderStatus.ENTREGADO, "delivered"],
    [OrderStatus.INGRESADO_GARANTIA, "receivedGuarantee"],
    [OrderStatus.EVALUACION_GARANTIA, "guaranteeEvaluation"],
    [OrderStatus.ENVIADO_A_STA, "sentToSta"],
    [OrderStatus.LISTO_ENTREGA_GARANTIA, "readyGuaranteeDelivery"],
  ])("resuelve la clave de %s", (status, key) => {
    expect(getOrderStatusKey(status)).toBe(key);
  });

  it("marca ENTREGADO como completado", () => {
    expect(getOrderStatusTone(OrderStatus.ENTREGADO)).toBe("completed");
    expect(getOrderStatusTone(OrderStatus.EN_DIAGNOSTICO)).toBe("progress");
  });

  it("valida valores de estado", () => {
    expect(isOrderStatus(OrderStatus.INGRESADO)).toBe(true);
    expect(isOrderStatus("OTRO")).toBe(false);
  });
});
