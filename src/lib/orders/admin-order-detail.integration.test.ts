import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";

import { getAdminOrderDetailById } from "./admin-order-detail";
import { createOrder } from "./create-order";

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("getAdminOrderDetailById", () => {
  it("devuelve los datos de la orden sin token ni auditoría", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser("personal");
    const created = await createOrder(prisma, actor.id, {
      type: "GARANTIA_RMA",
      purchaseDocument: "FACTURA-001",
      clientName: "Ana Torres",
      clientDocument: "20123456789",
      clientWhatsapp: "959 378 700",
      clientEmail: "ana@example.test",
      equipmentName: "Laptop",
      equipmentBrand: "Lenovo",
      equipmentModel: "ThinkPad T14",
      equipmentSerial: "SERIE-XYZ",
      accessories: ["CHARGER_CABLE", "BOX"],
      accessoriesOther: "Mouse inalámbrico",
      physicalConditions: ["SCRATCHES"],
      reportedIssue: "No enciende",
      observations: "Ingresa con funda",
    });

    const detail = await getAdminOrderDetailById(prisma, created.order.id);

    expect(detail).toMatchObject({
      id: created.order.id,
      correlativo: created.order.correlativo,
      type: "GARANTIA_RMA",
      status: "INGRESADO_GARANTIA",
      purchaseDocument: "FACTURA-001",
      clientName: "Ana Torres",
      clientDocument: "20123456789",
      clientWhatsapp: "+51959378700",
      clientEmail: "ana@example.test",
      equipmentName: "Laptop",
      equipmentBrand: "Lenovo",
      equipmentModel: "ThinkPad T14",
      equipmentSerial: "SERIE-XYZ",
      accessories: ["CHARGER_CABLE", "BOX"],
      accessoriesOther: "Mouse inalámbrico",
      physicalConditions: ["SCRATCHES"],
      reportedIssue: "No enciende",
      observations: "Ingresa con funda",
      trackingTokenVersion: 1,
      trackingTokenRevokedAt: null,
      createdByName: actor.name,
    });
    expect(detail).not.toHaveProperty("trackingTokenHash");
    expect(detail).not.toHaveProperty("createdById");
    expect(detail).not.toHaveProperty("createdBy");
    expect(detail).not.toHaveProperty("tokenAudit");
  });

  it("devuelve null para una orden inexistente", async () => {
    await expect(
      getAdminOrderDetailById(getTestPrisma(), "clxinexistente000000000000"),
    ).resolves.toBeNull();
  });
});
