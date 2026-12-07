import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";

import { createOrder } from "./create-order";
import { getAdminOrderReceiptTrackingUrl } from "./admin-order-receipt-tracking";
import { softDeleteOrderForActor } from "./delete-order";
import { revokeTrackingTokenForActor } from "./tracking-token-lifecycle";
import { isValidTrackingToken } from "./tracking-token";

vi.mock("@/lib/app-url", () => ({
  buildTrackingUrl: (token: string) => Promise.resolve(`https://cym.test/s/${token}`),
}));

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

async function createActiveOrder() {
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

  return { prisma, actor, created };
}

describe("getAdminOrderReceiptTrackingUrl", () => {
  it("reconstruye el enlace desde el token cifrado de una orden activa", async () => {
    const { prisma, created } = await createActiveOrder();

    const url = await getAdminOrderReceiptTrackingUrl(
      prisma,
      created.order.id,
    );
    const token = url?.split("/").at(-1);

    expect(url).toBe(`https://cym.test/s/${created.trackingToken}`);
    expect(token && isValidTrackingToken(token)).toBe(true);
  });

  it("devuelve null cuando el token fue revocado", async () => {
    const { prisma, actor, created } = await createActiveOrder();

    await revokeTrackingTokenForActor(prisma, created.order.id, actor.id);

    await expect(
      getAdminOrderReceiptTrackingUrl(prisma, created.order.id),
    ).resolves.toBeNull();
  });

  it("devuelve null para órdenes antiguas sin token cifrado", async () => {
    const { prisma, created } = await createActiveOrder();

    await prisma.order.update({
      where: { id: created.order.id },
      data: { trackingTokenEncrypted: null },
    });

    await expect(
      getAdminOrderReceiptTrackingUrl(prisma, created.order.id),
    ).resolves.toBeNull();
  });

  it("devuelve null para una orden eliminada lógicamente", async () => {
    const { prisma, actor, created } = await createActiveOrder();

    await softDeleteOrderForActor(prisma, created.order.id, actor.id);

    await expect(
      getAdminOrderReceiptTrackingUrl(prisma, created.order.id),
    ).resolves.toBeNull();
  });
});
