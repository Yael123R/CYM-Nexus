import { randomUUID } from "node:crypto";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";
import { createOrder } from "./create-order";
import { getPublicOrderByToken } from "./public-order";
import {
  InvalidExpectedVersionError,
  OrderTokenNotFoundError,
  regenerateTrackingTokenForActor,
  revokeTrackingTokenForActor,
  TokenVersionConflictError,
} from "./tracking-token-lifecycle";

const serviceOrder = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

async function setupOrder(overrides: Record<string, unknown> = {}): Promise<{
  prisma: ReturnType<typeof getTestPrisma>;
  actorId: string;
  orderId: string;
  token: string;
  trackingToken: string;
}> {
  const prisma = getTestPrisma();
  const actor = await createTestStaffUser("recepcion");
  const result = await createOrder(prisma, actor.id, {
    ...serviceOrder,
    ...overrides,
  });

  return {
    prisma,
    actorId: actor.id,
    orderId: result.order.id,
    token: result.order.trackingTokenHash,
    trackingToken: result.trackingToken,
  };
}

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

describe("revokeTrackingTokenForActor", () => {
  it("invalida el token, no incrementa la versión y audita una sola vez", async () => {
    const { prisma, actorId, orderId, trackingToken } = await setupOrder();

    await expect(
      revokeTrackingTokenForActor(prisma, orderId, actorId),
    ).resolves.toEqual({ revoked: true });

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    expect(order.trackingTokenVersion).toBe(1);
    expect(order.trackingTokenRevokedAt).not.toBeNull();
    await expect(
      getPublicOrderByToken(prisma, trackingToken),
    ).resolves.toBeNull();

    await expect(
      revokeTrackingTokenForActor(prisma, orderId, actorId),
    ).resolves.toEqual({ revoked: false });

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual([
      "GENERATED",
      "REVOKED",
    ]);
    expect(audits[1]).toMatchObject({
      actorId,
      tokenVersion: 1,
    });
  });

  it("devuelve un error genérico para una orden inexistente sin auditar", async () => {
    const prisma = getTestPrisma();

    await expect(
      revokeTrackingTokenForActor(prisma, randomUUID(), "actor-inexistente"),
    ).rejects.toBeInstanceOf(OrderTokenNotFoundError);

    await expect(prisma.orderTokenAudit.count()).resolves.toBe(0);
  });
});

describe("regenerateTrackingTokenForActor", () => {
  it("invalida el token anterior, incrementa la versión y audita", async () => {
    const { prisma, actorId, orderId, token, trackingToken } =
      await setupOrder();

    const result = await regenerateTrackingTokenForActor(
      prisma,
      orderId,
      actorId,
      1,
    );

    expect(result.trackingToken).toHaveLength(43);
    expect(result.trackingToken).not.toBe(trackingToken);

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    expect(order.trackingTokenVersion).toBe(2);
    expect(order.trackingTokenRevokedAt).toBeNull();
    expect(order.trackingTokenHash).not.toBe(token);
    await expect(
      getPublicOrderByToken(prisma, trackingToken),
    ).resolves.toBeNull();
    await expect(
      getPublicOrderByToken(prisma, result.trackingToken),
    ).resolves.toMatchObject({ correlativo: 1 });

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual([
      "GENERATED",
      "REGENERATED",
    ]);
    expect(audits[1]).toMatchObject({
      actorId,
      tokenVersion: 2,
    });
  });

  it("permite regenerar un token revocado y lo deja activo", async () => {
    const { prisma, actorId, orderId, trackingToken } = await setupOrder();

    await revokeTrackingTokenForActor(prisma, orderId, actorId);
    const result = await regenerateTrackingTokenForActor(
      prisma,
      orderId,
      actorId,
      1,
    );

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    expect(order.trackingTokenVersion).toBe(2);
    expect(order.trackingTokenRevokedAt).toBeNull();
    await expect(
      getPublicOrderByToken(prisma, trackingToken),
    ).resolves.toBeNull();
    await expect(
      getPublicOrderByToken(prisma, result.trackingToken),
    ).resolves.toMatchObject({ correlativo: 1 });

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual([
      "GENERATED",
      "REVOKED",
      "REGENERATED",
    ]);
    expect(audits.at(-1)).toMatchObject({ actorId, tokenVersion: 2 });
  });

  it("revoca el token recién regenerado si la revocación ocurre después", async () => {
    const { prisma, actorId, orderId } = await setupOrder();

    const regenerated = await regenerateTrackingTokenForActor(
      prisma,
      orderId,
      actorId,
      1,
    );
    await revokeTrackingTokenForActor(prisma, orderId, actorId);

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    expect(order.trackingTokenVersion).toBe(2);
    expect(order.trackingTokenRevokedAt).not.toBeNull();
    await expect(
      getPublicOrderByToken(prisma, regenerated.trackingToken),
    ).resolves.toBeNull();

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual([
      "GENERATED",
      "REGENERATED",
      "REVOKED",
    ]);
    expect(audits.at(-1)).toMatchObject({ actorId, tokenVersion: 2 });
  });

  it.each([
    ["ausente", undefined],
    ["cero", 0],
    ["negativa", -1],
    ["decimal", 1.5],
    ["NaN", Number.NaN],
    ["no numérica", "1"],
  ])(
    "rechaza una expectedVersion %s antes de abrir la transacción",
    async (_label, expectedVersion) => {
      const { prisma, actorId, orderId } = await setupOrder();

      await expect(
        regenerateTrackingTokenForActor(
          prisma,
          orderId,
          actorId,
          expectedVersion as number,
        ),
      ).rejects.toBeInstanceOf(InvalidExpectedVersionError);

      await expect(
        prisma.orderTokenAudit.count({ where: { orderId } }),
      ).resolves.toBe(1);
    },
  );

  it("devuelve conflicto sin token si la versión no coincide", async () => {
    const { prisma, actorId, orderId } = await setupOrder();

    await expect(
      regenerateTrackingTokenForActor(prisma, orderId, actorId, 2),
    ).rejects.toBeInstanceOf(TokenVersionConflictError);

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    expect(order.trackingTokenVersion).toBe(1);
    await expect(
      prisma.orderTokenAudit.count({ where: { orderId } }),
    ).resolves.toBe(1);
  });

  it("devuelve un error genérico para una orden inexistente sin auditar", async () => {
    const prisma = getTestPrisma();

    await expect(
      regenerateTrackingTokenForActor(prisma, randomUUID(), "actor", 1),
    ).rejects.toBeInstanceOf(OrderTokenNotFoundError);

    await expect(prisma.orderTokenAudit.count()).resolves.toBe(0);
  });

  it("permite exactamente una regeneración concurrente con la misma versión", async () => {
    const { prisma, actorId, orderId } = await setupOrder();

    const results = await Promise.allSettled([
      regenerateTrackingTokenForActor(prisma, orderId, actorId, 1),
      regenerateTrackingTokenForActor(prisma, orderId, actorId, 1),
    ]);

    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result) => result.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(
      TokenVersionConflictError,
    );

    const winner = (
      fulfilled[0] as PromiseFulfilledResult<{ trackingToken: string }>
    ).value;
    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    expect(order.trackingTokenVersion).toBe(2);
    await expect(
      getPublicOrderByToken(prisma, winner.trackingToken),
    ).resolves.not.toBeNull();

    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId },
      orderBy: { sequence: "asc" },
    });
    expect(audits.map((audit) => audit.action)).toEqual([
      "GENERATED",
      "REGENERATED",
    ]);
  });

  it("acepta los dos resultados válidos del cruce revocación/regeneración", async () => {
    const { prisma, actorId, orderId, trackingToken } = await setupOrder();

    const [revokeResult, regenerateResult] = await Promise.allSettled([
      revokeTrackingTokenForActor(prisma, orderId, actorId),
      regenerateTrackingTokenForActor(prisma, orderId, actorId, 1),
    ]);

    expect(revokeResult.status).toBe("fulfilled");
    expect(regenerateResult.status).toBe("fulfilled");

    const regenerated = (
      regenerateResult as PromiseFulfilledResult<{ trackingToken: string }>
    ).value;
    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
    });
    const audits = await prisma.orderTokenAudit.findMany({
      where: { orderId },
      orderBy: { sequence: "asc" },
    });

    if (order.trackingTokenRevokedAt === null) {
      await expect(
        getPublicOrderByToken(prisma, regenerated.trackingToken),
      ).resolves.not.toBeNull();
      expect(audits.map((audit) => audit.action)).toEqual([
        "GENERATED",
        "REVOKED",
        "REGENERATED",
      ]);
    } else {
      await expect(
        getPublicOrderByToken(prisma, regenerated.trackingToken),
      ).resolves.toBeNull();
      expect(audits.map((audit) => audit.action)).toEqual([
        "GENERATED",
        "REGENERATED",
        "REVOKED",
      ]);
    }

    await expect(
      getPublicOrderByToken(prisma, trackingToken),
    ).resolves.toBeNull();
  });

  it.each([
    ["SERVICIO_TECNICO", "INGRESADO"],
    ["GARANTIA_RMA", "INGRESADO_GARANTIA"],
  ])(
    "revoca y regenera en estado %s sin condicionar por estado",
    async (type, status) => {
      const { prisma, actorId, orderId } = await setupOrder({
        type,
        purchaseDocument: type === "GARANTIA_RMA" ? "FACTURA-001" : null,
      });

      await revokeTrackingTokenForActor(prisma, orderId, actorId);
      const result = await regenerateTrackingTokenForActor(
        prisma,
        orderId,
        actorId,
        1,
      );

      const order = await prisma.order.findUniqueOrThrow({
        where: { id: orderId },
      });
      expect(order.status).toBe(status);
      expect(order.trackingTokenVersion).toBe(2);
      await expect(
        getPublicOrderByToken(prisma, result.trackingToken),
      ).resolves.toMatchObject({ status });
    },
  );
});
