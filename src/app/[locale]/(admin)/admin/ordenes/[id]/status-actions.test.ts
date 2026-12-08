import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  advanceOrderStatusForActor: vi.fn(),
  requireStaffRole: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

vi.mock("@/lib/auth-staff-role", () => {
  class StaffAuthorizationError extends Error {
    constructor(message = "No autorizado.") {
      super(message);
      this.name = "StaffAuthorizationError";
    }
  }

  return {
    StaffAuthorizationError,
    requireStaffRole: mocks.requireStaffRole,
  };
});

vi.mock("@/lib/orders/advance-order-status", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("@/lib/orders/advance-order-status")
    >();

  return {
    ...actual,
    advanceOrderStatusForActor: mocks.advanceOrderStatusForActor,
  };
});

import { StaffAuthorizationError } from "@/lib/auth-staff-role";
import {
  OrderStatusConflictError,
  OrderStatusMismatchError,
  OrderStatusNotFoundError,
  OrderStatusTerminalError,
} from "@/lib/orders/advance-order-status";
import { OrderStatus } from "@/generated/prisma/enums";

import { advanceOrderStatusAction } from "./status-actions";

const orderId = "clxabcdefghijklmnopqrstuvw";

beforeEach(() => {
  mocks.advanceOrderStatusForActor.mockReset();
  mocks.requireStaffRole.mockReset();
  mocks.requireStaffRole.mockResolvedValue({
    user: { id: "staff-1" },
    role: "personal",
  });
});

describe("advanceOrderStatusAction", () => {
  it("verifica la sesión y devuelve el nuevo estado", async () => {
    const statusUpdatedAt = new Date("2026-12-07T18:00:00.000Z");
    mocks.advanceOrderStatusForActor.mockResolvedValue({
      status: OrderStatus.EN_DIAGNOSTICO,
      statusUpdatedAt,
    });

    await expect(
      advanceOrderStatusAction(orderId, OrderStatus.INGRESADO),
    ).resolves.toEqual({
      ok: true,
      status: OrderStatus.EN_DIAGNOSTICO,
      statusUpdatedAt: statusUpdatedAt.toISOString(),
    });

    expect(mocks.requireStaffRole).toHaveBeenCalledWith(
      "personal",
      "superadmin",
    );
    expect(mocks.advanceOrderStatusForActor).toHaveBeenCalledWith(
      {},
      orderId,
      OrderStatus.INGRESADO,
    );
  });

  it.each([
    [OrderStatus.LISTO_PARA_ENTREGA],
    [OrderStatus.LISTO_ENTREGA_GARANTIA],
  ])("permite el último avance a ENTREGADO desde %s", async (currentStatus) => {
    const statusUpdatedAt = new Date("2026-12-07T19:00:00.000Z");
    mocks.advanceOrderStatusForActor.mockResolvedValue({
      status: OrderStatus.ENTREGADO,
      statusUpdatedAt,
    });

    await expect(
      advanceOrderStatusAction(orderId, currentStatus),
    ).resolves.toEqual({
      ok: true,
      status: OrderStatus.ENTREGADO,
      statusUpdatedAt: statusUpdatedAt.toISOString(),
    });
    expect(mocks.advanceOrderStatusForActor).toHaveBeenCalledWith(
      {},
      orderId,
      currentStatus,
    );
  });

  it("rechaza un identificador inválido sin consultar la orden", async () => {
    await expect(
      advanceOrderStatusAction("../etc/passwd", OrderStatus.INGRESADO),
    ).resolves.toEqual({ ok: false, code: "notFound" });

    expect(mocks.requireStaffRole).not.toHaveBeenCalled();
    expect(mocks.advanceOrderStatusForActor).not.toHaveBeenCalled();
  });

  it("rechaza un estado esperado inválido sin consultar la orden", async () => {
    await expect(
      advanceOrderStatusAction(orderId, "ESTADO_INVALIDO"),
    ).resolves.toEqual({ ok: false, code: "invalidStatus" });

    expect(mocks.requireStaffRole).not.toHaveBeenCalled();
  });

  it("rechaza una sesión no autorizada", async () => {
    mocks.requireStaffRole.mockRejectedValue(new StaffAuthorizationError());

    await expect(
      advanceOrderStatusAction(orderId, OrderStatus.INGRESADO),
    ).resolves.toEqual({ ok: false, code: "unauthorized" });
  });

  it.each([
    ["no encontrada", new OrderStatusNotFoundError(), "notFound"],
    ["conflicto", new OrderStatusConflictError(), "conflict"],
    ["estado final", new OrderStatusTerminalError(), "terminal"],
    ["estado incompatible", new OrderStatusMismatchError(), "invalidStatus"],
    ["error interno", new Error("fallo"), "generic"],
  ] as const)("mapea el error %s", async (_label, error, code) => {
    mocks.advanceOrderStatusForActor.mockRejectedValue(error);

    await expect(
      advanceOrderStatusAction(orderId, OrderStatus.INGRESADO),
    ).resolves.toEqual({ ok: false, code });
  });
});
