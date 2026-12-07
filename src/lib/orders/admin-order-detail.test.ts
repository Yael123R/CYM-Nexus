import { describe, expect, it, vi } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";

import {
  getAdminOrderDetailById,
  isValidAdminOrderId,
} from "./admin-order-detail";

const orderId = "clxabcdefghijklmnopqrstuvw";
const record = {
  id: orderId,
  correlativo: 7,
  type: "SERVICIO_TECNICO" as const,
  status: "INGRESADO" as const,
  statusUpdatedAt: new Date("2026-12-06T12:00:00.000Z"),
  purchaseDocument: null,
  clientName: "Ana Torres",
  clientDocument: "12345678",
  clientWhatsapp: "+51959378700",
  clientEmail: null,
  equipmentName: "Laptop",
  equipmentBrand: "Lenovo",
  equipmentModel: "ThinkPad",
  equipmentSerial: "SERIE-XYZ",
  accessories: ["CHARGER_CABLE" as const],
  accessoriesOther: null,
  physicalConditions: ["GOOD" as const],
  reportedIssue: "No enciende",
  observations: null,
  createdAt: new Date("2026-12-06T12:00:00.000Z"),
  trackingTokenVersion: 3,
  trackingTokenRevokedAt: null,
  createdBy: { name: "Recepción" },
};

function fakeDb(result: unknown) {
  const findUnique = vi.fn().mockResolvedValue(result);
  const db = {
    order: { findUnique },
  } as unknown as PrismaClient;

  return { db, findUnique };
}

describe("isValidAdminOrderId", () => {
  it("acepta identificadores alfanuméricos", () => {
    expect(isValidAdminOrderId(orderId)).toBe(true);
    expect(
      isValidAdminOrderId("550e8400-e29b-41d4-a716-446655440000"),
    ).toBe(true);
  });

  it.each([
    ["vacío", ""],
    ["con espacios", "abc def"],
    ["con caracteres especiales", "abc$123"],
    ["demasiado largo", "a".repeat(65)],
  ])("rechaza un identificador %s", (_label, value) => {
    expect(isValidAdminOrderId(value)).toBe(false);
  });
});

describe("getAdminOrderDetailById", () => {
  it("consulta por id con select explícito y sin hash de token ni auditoría", async () => {
    const { db, findUnique } = fakeDb(record);

    const result = await getAdminOrderDetailById(db, orderId);
    const args = findUnique.mock.calls[0][0];

    expect(args.where).toEqual({ id: orderId, deletedAt: null });
    expect(args.select).toMatchObject({
      createdBy: { select: { name: true } },
    });
    expect(Object.keys(args.select).sort()).toEqual([
      "accessories",
      "accessoriesOther",
      "clientDocument",
      "clientEmail",
      "clientName",
      "clientWhatsapp",
      "correlativo",
      "createdAt",
      "createdBy",
      "equipmentBrand",
      "equipmentModel",
      "equipmentName",
      "equipmentSerial",
      "id",
      "observations",
      "physicalConditions",
      "purchaseDocument",
      "reportedIssue",
      "status",
      "statusUpdatedAt",
      "trackingTokenRevokedAt",
      "trackingTokenVersion",
      "type",
    ]);
    expect(args.select).not.toHaveProperty("trackingTokenHash");
    expect(args.select).not.toHaveProperty("createdById");
    expect(args.select).not.toHaveProperty("tokenAudit");

    expect(result).toMatchObject({
      id: orderId,
      correlativo: 7,
      trackingTokenVersion: 3,
      trackingTokenRevokedAt: null,
      createdByName: "Recepción",
    });
    expect(result).not.toHaveProperty("createdBy");
  });

  it("devuelve null para una orden inexistente", async () => {
    const { db } = fakeDb(null);

    await expect(getAdminOrderDetailById(db, orderId)).resolves.toBeNull();
  });

  it("no consulta la base con un id inválido", async () => {
    const { db, findUnique } = fakeDb(record);

    await expect(getAdminOrderDetailById(db, "../etc/passwd")).resolves.toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });
});
