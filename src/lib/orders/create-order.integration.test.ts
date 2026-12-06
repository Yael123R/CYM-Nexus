import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";
import { createOrder } from "./create-order";
import { hashTrackingToken } from "./tracking-token";

const serviceOrder = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("createOrder", () => {
  it("crea la orden, el token y el evento GENERATED en una transacción", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser("recepcion");

    const result = await createOrder(prisma, actor.id, serviceOrder);

    expect(result.order.correlativo).toBe(1);
    expect(result.order.status).toBe("INGRESADO");
    expect(result.order.trackingTokenVersion).toBe(1);
    expect(result.order.trackingTokenHash).toHaveLength(64);
    expect(result.trackingToken).toHaveLength(43);
    expect(result.order.trackingTokenHash).toBe(
      hashTrackingToken(result.trackingToken),
    );

    const audit = await prisma.orderTokenAudit.findMany({
      where: { orderId: result.order.id },
      orderBy: { sequence: "asc" },
    });

    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({
      action: "GENERATED",
      actorId: actor.id,
      tokenVersion: 1,
    });
  });

  it("no acepta createdAt ni createdById desde el cliente", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser("administracion");
    const before = new Date();

    const result = await createOrder(prisma, actor.id, {
      ...serviceOrder,
      createdAt: new Date("2000-01-01T00:00:00.000Z"),
      createdById: "cliente-malicioso",
    });

    expect(result.order.createdAt.getTime()).toBeGreaterThanOrEqual(
      before.getTime() - 1000,
    );
    expect(result.order.createdById).toBe(actor.id);
  });

  it("persiste accesorios vacíos y condiciones físicas válidas", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser();

    const result = await createOrder(prisma, actor.id, {
      ...serviceOrder,
      physicalConditions: ["SCRATCHES", "DENTS_CRACKS"],
    });

    expect(result.order.accessories).toEqual([]);
    expect(result.order.physicalConditions).toEqual([
      "SCRATCHES",
      "DENTS_CRACKS",
    ]);
  });

  it("crea garantías con estado INGRESADO_GARANTIA y documento de compra", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser();

    const result = await createOrder(prisma, actor.id, {
      ...serviceOrder,
      type: "GARANTIA_RMA",
      clientDocument: "20123456789",
      purchaseDocument: "FACTURA-001",
    });

    expect(result.order.status).toBe("INGRESADO_GARANTIA");
    expect(result.order.purchaseDocument).toBe("FACTURA-001");
  });

  it("genera correlativos consecutivos", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser();

    const first = await createOrder(prisma, actor.id, serviceOrder);
    const second = await createOrder(prisma, actor.id, serviceOrder);

    expect(first.order.correlativo).toBe(1);
    expect(second.order.correlativo).toBe(2);
  });

  it("rechaza una entrada inválida sin escribir en la base", async () => {
    const prisma = getTestPrisma();
    const actor = await createTestStaffUser();

    await expect(
      createOrder(prisma, actor.id, {
        ...serviceOrder,
        clientDocument: "123",
      }),
    ).rejects.toThrow();

    await expect(prisma.order.count()).resolves.toBe(0);
  });
});
