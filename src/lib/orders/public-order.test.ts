import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import { getPublicOrderByToken } from "./public-order";
import { generateTrackingToken, hashTrackingToken } from "./tracking-token";

const token = generateTrackingToken().token;
const createdAt = new Date("2026-12-06T12:00:00.000Z");
const statusUpdatedAt = new Date("2026-12-07T12:00:00.000Z");

const record = {
  correlativo: 7,
  type: "SERVICIO_TECNICO",
  status: "INGRESADO",
  createdAt,
  statusUpdatedAt,
  equipmentName: "Laptop",
  equipmentBrand: null,
  equipmentModel: "ThinkPad T14",
  reportedIssue: "No enciende",
};

function fakeDb(result: unknown) {
  const findFirst = vi.fn().mockResolvedValue(result);
  const db = {
    order: { findFirst },
  } as unknown as PrismaClient;

  return { db, findFirst };
}

describe("getPublicOrderByToken", () => {
  it("busca solo por hash y token no revocado, con select explícito", async () => {
    const { db, findFirst } = fakeDb(record);

    const result = await getPublicOrderByToken(db, token);
    const args = findFirst.mock.calls[0][0];

    expect(args.where).toEqual({
      trackingTokenHash: hashTrackingToken(token),
      trackingTokenRevokedAt: null,
      deletedAt: null,
    });
    expect(Object.keys(args.select).sort()).toEqual([
      "correlativo",
      "createdAt",
      "equipmentBrand",
      "equipmentModel",
      "equipmentName",
      "reportedIssue",
      "status",
      "statusUpdatedAt",
      "type",
    ]);
    expect(args.select).not.toHaveProperty("id");
    expect(args.select).not.toHaveProperty("equipmentSerial");
    expect(args.select).not.toHaveProperty("clientName");
    expect(args.select).not.toHaveProperty("clientDocument");
    expect(args.select).not.toHaveProperty("clientWhatsapp");
    expect(args.select).not.toHaveProperty("clientEmail");
    expect(args.select).not.toHaveProperty("observations");
    expect(args.select).not.toHaveProperty("purchaseDocument");
    expect(args.select).not.toHaveProperty("trackingTokenHash");
    expect(args.select).not.toHaveProperty("trackingTokenVersion");

    expect(result).toEqual({
      correlativo: 7,
      type: "SERVICIO_TECNICO",
      status: "INGRESADO",
      receivedAt: createdAt,
      statusUpdatedAt,
      equipmentName: "Laptop",
      equipmentBrand: null,
      equipmentModel: "ThinkPad T14",
      reportedIssue: "No enciende",
    });
    expect(result).not.toHaveProperty("createdAt");
  });

  it("devuelve null para un token inexistente sin filtrar la causa", async () => {
    const { db } = fakeDb(null);

    await expect(getPublicOrderByToken(db, token)).resolves.toBeNull();
  });

  it.each([
    ["vacío", ""],
    ["corto", "abc"],
    ["con relleno", `${token}=`],
    ["con caracteres inválidos", `${token.slice(0, 42)}!`],
    ["correlativo", "000001"],
    ["de 44 caracteres", `${token}A`],
  ])("no consulta la base con un token %s", async (_label, invalidToken) => {
    const { db, findFirst } = fakeDb(record);

    await expect(getPublicOrderByToken(db, invalidToken)).resolves.toBeNull();
    expect(findFirst).not.toHaveBeenCalled();
  });
});
