import { describe, expect, it } from "vitest";

import { OrderStatus, OrderType } from "@/generated/prisma/enums";

import {
  buildPublicTrackingView,
  getPublicTrackingStatusKey,
  getPublicTrackingTypeKey,
} from "./public-tracking";

const receivedAt = new Date("2026-12-07T12:00:00.000Z");
const statusUpdatedAt = new Date("2026-12-08T15:30:00.000Z");

const order = {
  correlativo: 12,
  type: OrderType.SERVICIO_TECNICO,
  status: OrderStatus.INGRESADO,
  receivedAt,
  statusUpdatedAt,
  equipmentName: "Laptop",
  equipmentBrand: "Lenovo",
  equipmentModel: "ThinkPad T14",
  reportedIssue: "No enciende",
};

describe("buildPublicTrackingView", () => {
  it("devuelve null cuando el token no resuelve una orden", () => {
    expect(buildPublicTrackingView(null)).toBeNull();
  });

  it("expone solo los campos permitidos del DTO publico", () => {
    const view = buildPublicTrackingView(order);

    expect(view).toEqual({
      orderNumber: 12,
      type: OrderType.SERVICIO_TECNICO,
      status: OrderStatus.INGRESADO,
      receivedAt,
      statusUpdatedAt,
      equipmentName: "Laptop",
      equipmentBrand: "Lenovo",
      equipmentModel: "ThinkPad T14",
      reportedIssue: "No enciende",
    });
    expect(Object.keys(view ?? {}).sort()).toEqual([
      "equipmentBrand",
      "equipmentModel",
      "equipmentName",
      "orderNumber",
      "receivedAt",
      "reportedIssue",
      "status",
      "statusUpdatedAt",
      "type",
    ]);
    expect(view).not.toHaveProperty("equipmentSerial");
    expect(view).not.toHaveProperty("clientName");
    expect(view).not.toHaveProperty("clientDocument");
    expect(view).not.toHaveProperty("clientWhatsapp");
    expect(view).not.toHaveProperty("clientEmail");
    expect(view).not.toHaveProperty("observations");
    expect(view).not.toHaveProperty("trackingTokenHash");
  });
});

describe("getPublicTrackingTypeKey", () => {
  it.each([
    [OrderType.SERVICIO_TECNICO, "service"],
    [OrderType.GARANTIA_RMA, "guarantee"],
    ["TIPO_DESCONOCIDO" as OrderType, "unknown"],
  ])("resuelve el tipo %s", (type, expected) => {
    expect(getPublicTrackingTypeKey(type)).toBe(expected);
  });
});

describe("getPublicTrackingStatusKey", () => {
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
    ["ESTADO_DESCONOCIDO" as OrderStatus, "unknown"],
  ])("resuelve el estado %s", (status, expected) => {
    expect(getPublicTrackingStatusKey(status)).toBe(expected);
  });
});
