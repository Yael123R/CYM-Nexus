import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";

import { getAdminOrderReceiptById } from "./admin-order-receipt";
import { createOrder } from "./create-order";
import { softDeleteOrderForActor } from "./delete-order";

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("getAdminOrderReceiptById", () => {
  it("devuelve el comprobante de una orden activa sin token", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser("superadmin");
    const created = await createOrder(prisma, actor.id, {
      type: "SERVICIO_TECNICO",
      clientName: "Ana Torres",
      clientDocument: "12345678",
      clientWhatsapp: "959 378 700",
      equipmentName: "Laptop",
      equipmentBrand: "Lenovo",
      equipmentModel: "ThinkPad T14",
      equipmentSerial: "SERIE-XYZ",
      accessories: ["CHARGER_CABLE"],
      physicalConditions: ["GOOD"],
      reportedIssue: "No enciende",
    });

    const receipt = await getAdminOrderReceiptById(prisma, created.order.id);

    expect(receipt).toMatchObject({
      correlativo: created.order.correlativo,
      clientName: "Ana Torres",
      clientDocument: "12345678",
      equipmentSerial: "SERIE-XYZ",
      createdAt: created.order.createdAt.toISOString(),
    });
    expect(receipt).not.toHaveProperty("trackingTokenHash");
    expect(receipt).not.toHaveProperty("trackingTokenRevokedAt");
    expect(receipt).not.toHaveProperty("deletedAt");
  });

  it("devuelve null para una orden eliminada lógicamente", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser("superadmin");
    const created = await createOrder(prisma, actor.id, {
      type: "SERVICIO_TECNICO",
      clientName: "Ana Torres",
      clientDocument: "12345678",
      clientWhatsapp: "959 378 700",
      equipmentName: "Laptop",
      physicalConditions: ["GOOD"],
      reportedIssue: "No enciende",
    });

    await softDeleteOrderForActor(prisma, created.order.id, actor.id);

    await expect(
      getAdminOrderReceiptById(prisma, created.order.id),
    ).resolves.toBeNull();
  });
});
