import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { OrderStatus, OrderType } from "@/generated/prisma/enums";
import {
  createTestStaffUser,
  disconnectTestPrisma,
  getTestPrisma,
  truncateOrders,
} from "@/test/db";

import {
  advanceOrderStatusForActor,
  OrderStatusConflictError,
  OrderStatusMismatchError,
  OrderStatusNotFoundError,
  OrderStatusTerminalError,
} from "./advance-order-status";
import { getAdminOrderDetailById } from "./admin-order-detail";
import { createOrder } from "./create-order";
import { getPublicOrderByToken } from "./public-order";
import { buildPublicTrackingSteps } from "./public-tracking-steps";

beforeEach(async () => {
  await truncateOrders();
});

afterAll(async () => {
  await disconnectTestPrisma();
});

async function createTestOrderResult(type: OrderType) {
  const prisma = getTestPrisma();
  const actor = await createTestStaffUser("personal");
  const created = await createOrder(prisma, actor.id, {
    type,
    purchaseDocument: type === OrderType.GARANTIA_RMA ? "FACTURA-001" : null,
    clientName: "Ana Torres",
    clientDocument: "12345678",
    clientWhatsapp: "959 378 700",
    clientEmail: null,
    equipmentName: "Laptop",
    equipmentBrand: "Lenovo",
    equipmentModel: "ThinkPad T14",
    equipmentSerial: "SERIE-XYZ",
    accessories: ["CHARGER_CABLE"],
    accessoriesOther: null,
    physicalConditions: ["GOOD"],
    reportedIssue: "No enciende",
    observations: null,
  });

  return created;
}

async function createTestOrder(type: OrderType) {
  const created = await createTestOrderResult(type);

  return created.order;
}

describe("advanceOrderStatusForActor", () => {
  it("recorre la secuencia completa de servicio técnico y actualiza la fecha", async () => {
    const prisma = getTestPrisma();
    const order = await createTestOrder(OrderType.SERVICIO_TECNICO);
    const originalStatusDate = new Date("2026-01-01T00:00:00.000Z");

    await prisma.order.update({
      where: { id: order.id },
      data: { statusUpdatedAt: originalStatusDate },
    });

    const transitions = [
      [OrderStatus.INGRESADO, OrderStatus.EN_DIAGNOSTICO],
      [OrderStatus.EN_DIAGNOSTICO, OrderStatus.EN_REPARACION],
      [OrderStatus.EN_REPARACION, OrderStatus.LISTO_PARA_ENTREGA],
      [OrderStatus.LISTO_PARA_ENTREGA, OrderStatus.ENTREGADO],
    ] as const;

    for (const [current, next] of transitions) {
      const result = await advanceOrderStatusForActor(
        prisma,
        order.id,
        current,
      );

      expect(result.previousStatus).toBe(current);
      expect(result.status).toBe(next);
      expect(result.statusUpdatedAt.getTime()).toBeGreaterThan(
        originalStatusDate.getTime(),
      );
    }

    const stored = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true, statusUpdatedAt: true },
    });

    expect(stored.status).toBe(OrderStatus.ENTREGADO);
    expect(stored.statusUpdatedAt.getTime()).toBeGreaterThan(
      originalStatusDate.getTime(),
    );
  });

  it("recorre la secuencia completa de garantía RMA", async () => {
    const prisma = getTestPrisma();
    const order = await createTestOrder(OrderType.GARANTIA_RMA);

    const transitions = [
      [OrderStatus.INGRESADO_GARANTIA, OrderStatus.EVALUACION_GARANTIA],
      [OrderStatus.EVALUACION_GARANTIA, OrderStatus.ENVIADO_A_STA],
      [OrderStatus.ENVIADO_A_STA, OrderStatus.LISTO_ENTREGA_GARANTIA],
      [OrderStatus.LISTO_ENTREGA_GARANTIA, OrderStatus.ENTREGADO],
    ] as const;

    for (const [current, next] of transitions) {
      await expect(
        advanceOrderStatusForActor(prisma, order.id, current),
      ).resolves.toMatchObject({ status: next });
    }
  });

  it("refleja ENTREGADO en el detalle administrativo y en el portal", async () => {
    const prisma = getTestPrisma();
    const created = await createTestOrderResult(OrderType.SERVICIO_TECNICO);

    for (const status of [
      OrderStatus.INGRESADO,
      OrderStatus.EN_DIAGNOSTICO,
      OrderStatus.EN_REPARACION,
      OrderStatus.LISTO_PARA_ENTREGA,
    ]) {
      await advanceOrderStatusForActor(prisma, created.order.id, status);
    }

    const detail = await getAdminOrderDetailById(prisma, created.order.id);
    const publicOrder = await getPublicOrderByToken(
      prisma,
      created.trackingToken,
    );

    expect(detail?.status).toBe(OrderStatus.ENTREGADO);
    expect(publicOrder?.status).toBe(OrderStatus.ENTREGADO);
    expect(detail?.statusUpdatedAt.getTime()).toBeGreaterThanOrEqual(
      detail?.createdAt.getTime() ?? 0,
    );

    const steps = buildPublicTrackingSteps(
      OrderType.SERVICIO_TECNICO,
      OrderStatus.ENTREGADO,
    );

    expect(steps.currentIndex).toBe(4);
    expect(steps.steps.at(-1)).toEqual({
      key: "delivered",
      state: "current",
    });
  });

  it("rechaza un estado esperado incompatible con el tipo", async () => {
    const prisma = getTestPrisma();
    const order = await createTestOrder(OrderType.SERVICIO_TECNICO);

    await expect(
      advanceOrderStatusForActor(
        prisma,
        order.id,
        OrderStatus.INGRESADO_GARANTIA,
      ),
    ).rejects.toBeInstanceOf(OrderStatusMismatchError);
  });

  it("rechaza avanzar una orden ya entregada", async () => {
    const prisma = getTestPrisma();
    const order = await createTestOrder(OrderType.SERVICIO_TECNICO);

    for (const status of [
      OrderStatus.INGRESADO,
      OrderStatus.EN_DIAGNOSTICO,
      OrderStatus.EN_REPARACION,
      OrderStatus.LISTO_PARA_ENTREGA,
    ]) {
      await advanceOrderStatusForActor(prisma, order.id, status);
    }

    await expect(
      advanceOrderStatusForActor(prisma, order.id, OrderStatus.ENTREGADO),
    ).rejects.toBeInstanceOf(OrderStatusTerminalError);
  });

  it("no encuentra órdenes eliminadas", async () => {
    const prisma = getTestPrisma();
    const order = await createTestOrder(OrderType.SERVICIO_TECNICO);

    await prisma.order.update({
      where: { id: order.id },
      data: { deletedAt: new Date() },
    });

    await expect(
      advanceOrderStatusForActor(prisma, order.id, OrderStatus.INGRESADO),
    ).rejects.toBeInstanceOf(OrderStatusNotFoundError);
  });

  it("permite exactamente un avance concurrente desde el mismo estado", async () => {
    const prisma = getTestPrisma();
    const order = await createTestOrder(OrderType.SERVICIO_TECNICO);

    const results = await Promise.allSettled([
      advanceOrderStatusForActor(prisma, order.id, OrderStatus.INGRESADO),
      advanceOrderStatusForActor(prisma, order.id, OrderStatus.INGRESADO),
    ]);

    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result) => result.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    if (rejected[0]?.status === "rejected") {
      expect(rejected[0].reason).toBeInstanceOf(OrderStatusConflictError);
    }

    const stored = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true },
    });

    expect(stored.status).toBe(OrderStatus.EN_DIAGNOSTICO);
  });
});
