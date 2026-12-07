import { describe, expect, it, vi } from "vitest";

import type { PrismaClient } from "@/generated/prisma/client";

import {
  getAdminOrderReceiptById,
  isValidAdminOrderReceiptId,
} from "./admin-order-receipt";

const orderId = "clxabcdefghijklmnopqrstuvw";
const createdAt = new Date("2026-12-07T12:00:00.000Z");
const record = {
  correlativo: 7,
  createdAt,
  type: "SERVICIO_TECNICO" as const,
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
};

function fakeDb(result: unknown) {
  const findUnique = vi.fn().mockResolvedValue(result);
  const db = {
    order: { findUnique },
  } as unknown as PrismaClient;

  return { db, findUnique };
}

describe("isValidAdminOrderReceiptId", () => {
  it("acepta identificadores alfanuméricos", () => {
    expect(isValidAdminOrderReceiptId(orderId)).toBe(true);
    expect(
      isValidAdminOrderReceiptId("550e8400-e29b-41d4-a716-446655440000"),
    ).toBe(true);
  });

  it.each([
    ["vacío", ""],
    ["con espacios", "abc def"],
    ["con caracteres especiales", "abc$123"],
    ["demasiado largo", "a".repeat(65)],
  ])("rechaza un identificador %s", (_label, value) => {
    expect(isValidAdminOrderReceiptId(value)).toBe(false);
  });
});

describe("getAdminOrderReceiptById", () => {
  it("consulta solo los campos del comprobante y excluye órdenes eliminadas", async () => {
    const { db, findUnique } = fakeDb(record);

    const result = await getAdminOrderReceiptById(db, orderId);
    const args = findUnique.mock.calls[0][0];

    expect(args.where).toEqual({ id: orderId, deletedAt: null });
    expect(Object.keys(args.select).sort()).toEqual([
      "accessories",
      "accessoriesOther",
      "clientDocument",
      "clientEmail",
      "clientName",
      "clientWhatsapp",
      "correlativo",
      "createdAt",
      "equipmentBrand",
      "equipmentModel",
      "equipmentName",
      "equipmentSerial",
      "observations",
      "physicalConditions",
      "purchaseDocument",
      "reportedIssue",
      "type",
    ]);
    expect(args.select).not.toHaveProperty("trackingTokenHash");
    expect(args.select).not.toHaveProperty("trackingTokenVersion");
    expect(args.select).not.toHaveProperty("trackingTokenRevokedAt");
    expect(args.select).not.toHaveProperty("tokenAudit");
    expect(args.select).not.toHaveProperty("deletedAt");
    expect(args.select).not.toHaveProperty("createdById");

    expect(result).toMatchObject({
      correlativo: 7,
      createdAt: createdAt.toISOString(),
      clientName: "Ana Torres",
      equipmentSerial: "SERIE-XYZ",
    });
    expect(result).not.toHaveProperty("trackingTokenHash");
  });

  it("devuelve null para una orden inexistente", async () => {
    const { db } = fakeDb(null);

    await expect(getAdminOrderReceiptById(db, orderId)).resolves.toBeNull();
  });

  it("no consulta la base con un id inválido", async () => {
    const { db, findUnique } = fakeDb(record);

    await expect(
      getAdminOrderReceiptById(db, "../etc/passwd"),
    ).resolves.toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });
});
