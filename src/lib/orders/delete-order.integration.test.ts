import { afterAll, beforeEach, describe, expect, it } from "vitest";

import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";

import { getAdminOrderDetailById } from "./admin-order-detail";
import { listAdminOrders, parseAdminOrderListParams } from "./admin-order-list";
import { createOrder } from "./create-order";
import {
  OrderNotFoundError,
  softDeleteOrderForActor,
} from "./delete-order";
import { getPublicOrderByToken } from "./public-order";

const baseOrder = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

async function setupOrder() {
  const prisma = getTestPrisma();
  const actor = await createTestStaffUser("superadmin");
  const result = await createOrder(prisma, actor.id, baseOrder);

  return {
    prisma,
    actor,
    order: result.order,
    trackingToken: result.trackingToken,
  };
}

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("softDeleteOrderForActor", () => {
  it("oculta la orden, revoca el enlace y conserva la auditoría", async () => {
    const { prisma, actor, order, trackingToken } = await setupOrder();

    await expect(
      softDeleteOrderForActor(prisma, order.id, actor.id),
    ).resolves.toEqual({ deleted: true });

    const deleted = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(deleted.deletedAt).toBeInstanceOf(Date);
    expect(deleted.deletedById).toBe(actor.id);
    expect(deleted.trackingTokenRevokedAt).not.toBeNull();
    expect(deleted.trackingTokenVersion).toBe(1);

    await expect(
      getPublicOrderByToken(prisma, trackingToken),
    ).resolves.toBeNull();
    await expect(
      getAdminOrderDetailById(prisma, order.id),
    ).resolves.toBeNull();

    const list = await listAdminOrders(
      prisma,
      parseAdminOrderListParams({}),
    );
    expect(list.total).toBe(0);
    expect(list.items).toHaveLength(0);

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId: order.id },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual([
      "GENERATED",
      "REVOKED",
    ]);
    expect(audits[1]).toMatchObject({
      actorId: actor.id,
      tokenVersion: 1,
    });
  });

  it("no agrega una revocación duplicada si el enlace ya estaba revocado", async () => {
    const { prisma, actor, order } = await setupOrder();

    await prisma.order.update({
      where: { id: order.id },
      data: { trackingTokenRevokedAt: new Date() },
    });

    await softDeleteOrderForActor(prisma, order.id, actor.id);

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId: order.id },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual(["GENERATED"]);
  });

  it("rechaza una orden inexistente o ya eliminada", async () => {
    const { prisma, actor, order } = await setupOrder();

    await softDeleteOrderForActor(prisma, order.id, actor.id);

    await expect(
      softDeleteOrderForActor(prisma, order.id, actor.id),
    ).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it("no elimina otras órdenes ni sus auditorías", async () => {
    const { prisma, actor, order } = await setupOrder();
    const other = await createOrder(prisma, actor.id, {
      ...baseOrder,
      clientDocument: "87654321",
    });

    await softDeleteOrderForActor(prisma, order.id, actor.id);

    await expect(
      prisma.order.findUnique({ where: { id: other.order.id } }),
    ).resolves.not.toBeNull();
    await expect(
      prisma.orderTokenAudit.count({ where: { orderId: other.order.id } }),
    ).resolves.toBe(1);
  });
});
