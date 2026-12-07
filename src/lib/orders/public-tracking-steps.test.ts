import { describe, expect, it } from "vitest";

import { OrderStatus, OrderType } from "@/generated/prisma/enums";

import {
  buildPublicTrackingSteps,
  getPublicTrackingNextStepKey,
  getPublicTrackingStepKeys,
} from "./public-tracking-steps";

describe("getPublicTrackingStepKeys", () => {
  it("define las etapas de servicio técnico en orden", () => {
    expect(getPublicTrackingStepKeys(OrderType.SERVICIO_TECNICO)).toEqual([
      "received",
      "diagnosis",
      "repair",
      "readyForPickup",
      "delivered",
    ]);
  });

  it("define las etapas de garantía RMA en orden", () => {
    expect(getPublicTrackingStepKeys(OrderType.GARANTIA_RMA)).toEqual([
      "received",
      "guaranteeEvaluation",
      "sentToSta",
      "readyForPickup",
      "delivered",
    ]);
  });

  it("no inventa etapas para un tipo desconocido", () => {
    expect(getPublicTrackingStepKeys("TIPO_DESCONOCIDO" as OrderType)).toEqual(
      [],
    );
  });
});

describe("buildPublicTrackingSteps", () => {
  it("marca la recepción como etapa actual en servicio técnico", () => {
    const result = buildPublicTrackingSteps(
      OrderType.SERVICIO_TECNICO,
      OrderStatus.INGRESADO,
    );

    expect(result.currentIndex).toBe(0);
    expect(result.attention).toBe(false);
    expect(result.steps.map((step) => step.state)).toEqual([
      "current",
      "pending",
      "pending",
      "pending",
      "pending",
    ]);
  });

  it("marca la recepción como etapa actual en garantía RMA", () => {
    const result = buildPublicTrackingSteps(
      OrderType.GARANTIA_RMA,
      OrderStatus.INGRESADO_GARANTIA,
    );

    expect(result.currentIndex).toBe(0);
    expect(result.attention).toBe(false);
    expect(result.steps[0]).toEqual({ key: "received", state: "current" });
    expect(result.steps.map((step) => step.state)).toEqual([
      "current",
      "pending",
      "pending",
      "pending",
      "pending",
    ]);
  });

  it.each([
    [OrderStatus.EN_DIAGNOSTICO, 1, ["completed", "current", "pending", "pending", "pending"]],
    [OrderStatus.EN_REPARACION, 2, ["completed", "completed", "current", "pending", "pending"]],
    [OrderStatus.LISTO_PARA_ENTREGA, 3, ["completed", "completed", "completed", "current", "pending"]],
    [OrderStatus.ENTREGADO, 4, ["completed", "completed", "completed", "completed", "current"]],
  ] as const)(
    "ubica el estado %s en la etapa de servicio técnico %i",
    (status, index, states) => {
      const result = buildPublicTrackingSteps(
        OrderType.SERVICIO_TECNICO,
        status,
      );

      expect(result.currentIndex).toBe(index);
      expect(result.steps.map((step) => step.state)).toEqual(states);
    },
  );

  it.each([
    [OrderStatus.EVALUACION_GARANTIA, 1],
    [OrderStatus.ENVIADO_A_STA, 2],
    [OrderStatus.LISTO_ENTREGA_GARANTIA, 3],
    [OrderStatus.ENTREGADO, 4],
  ] as const)(
    "ubica el estado %s en la etapa de garantía RMA %i",
    (status, index) => {
      const result = buildPublicTrackingSteps(OrderType.GARANTIA_RMA, status);

      expect(result.currentIndex).toBe(index);
      expect(result.attention).toBe(false);
    },
  );

  it("muestra atención sin etapa actual ante un estado desconocido", () => {
    const result = buildPublicTrackingSteps(
      OrderType.SERVICIO_TECNICO,
      "ESTADO_DESCONOCIDO" as OrderStatus,
    );

    expect(result.currentIndex).toBe(-1);
    expect(result.attention).toBe(true);
    expect(result.steps[0]).toEqual({ key: "received", state: "attention" });
    expect(result.steps.slice(1).every((step) => step.state === "pending")).toBe(
      true,
    );
  });

  it("muestra atención y no inventa etapas para un tipo desconocido", () => {
    const result = buildPublicTrackingSteps(
      "TIPO_DESCONOCIDO" as OrderType,
      OrderStatus.INGRESADO,
    );

    expect(result.steps).toEqual([]);
    expect(result.currentIndex).toBe(-1);
    expect(result.attention).toBe(true);
  });

  it("considera una combinación de tipo y estado como atención", () => {
    const result = buildPublicTrackingSteps(
      OrderType.GARANTIA_RMA,
      OrderStatus.INGRESADO,
    );

    expect(result.attention).toBe(true);
    expect(result.currentIndex).toBe(-1);
  });
});

describe("getPublicTrackingNextStepKey", () => {
  it("indica diagnóstico para un servicio técnico recién ingresado", () => {
    expect(
      getPublicTrackingNextStepKey(
        OrderType.SERVICIO_TECNICO,
        OrderStatus.INGRESADO,
      ),
    ).toBe("diagnosis");
  });

  it("indica evaluación para una garantía recién ingresada", () => {
    expect(
      getPublicTrackingNextStepKey(
        OrderType.GARANTIA_RMA,
        OrderStatus.INGRESADO_GARANTIA,
      ),
    ).toBe("guaranteeEvaluation");
  });

  it.each([
    [OrderStatus.EN_DIAGNOSTICO, "repair"],
    [OrderStatus.EN_REPARACION, "review"],
    [OrderStatus.LISTO_PARA_ENTREGA, "readyForPickup"],
    [OrderStatus.ENTREGADO, "delivered"],
    [OrderStatus.EVALUACION_GARANTIA, "review"],
    [OrderStatus.ENVIADO_A_STA, "sentToSta"],
    [OrderStatus.LISTO_ENTREGA_GARANTIA, "readyForPickup"],
  ])("indica el siguiente paso para %s", (status, expected) => {
    expect(
      getPublicTrackingNextStepKey(OrderType.SERVICIO_TECNICO, status),
    ).toBe(expected);
  });

  it("indica revisión cuando el estado no se reconoce", () => {
    expect(
      getPublicTrackingNextStepKey(
        OrderType.SERVICIO_TECNICO,
        "ESTADO_DESCONOCIDO" as OrderStatus,
      ),
    ).toBe("review");
  });

  it("indica contacto cuando el tipo no se reconoce", () => {
    expect(
      getPublicTrackingNextStepKey(
        "TIPO_DESCONOCIDO" as OrderType,
        OrderStatus.INGRESADO,
      ),
    ).toBe("contact");
  });
});
