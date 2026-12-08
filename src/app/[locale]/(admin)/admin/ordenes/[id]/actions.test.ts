import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

const mocks = vi.hoisted(() => ({
  deleteOrder: vi.fn(),
  getTrackingLink: vi.fn(),
  regenerateTrackingToken: vi.fn(),
  revokeTrackingToken: vi.fn(),
}));

vi.mock("@/lib/auth-staff-role", () => {
  class StaffAuthorizationError extends Error {
    constructor(message = "No autorizado.") {
      super(message);
      this.name = "StaffAuthorizationError";
    }
  }

  return {
    StaffAuthorizationError,
    requireStaffRole: vi.fn(),
  };
});

vi.mock("@/lib/orders/delete-order-service", () => ({
  deleteOrder: mocks.deleteOrder,
}));
vi.mock("@/lib/orders/tracking-token-service", () => ({
  getTrackingLink: mocks.getTrackingLink,
  regenerateTrackingToken: mocks.regenerateTrackingToken,
  revokeTrackingToken: mocks.revokeTrackingToken,
}));

import { StaffAuthorizationError } from "@/lib/auth-staff-role";
import { OrderNotFoundError } from "@/lib/orders/delete-order";
import {
  InvalidExpectedVersionError,
  OrderTokenNotFoundError,
  TokenVersionConflictError,
} from "@/lib/orders/tracking-token-lifecycle";
import {
  deleteOrderAction,
  getTrackingLinkAction,
  regenerateTrackingTokenAction,
  revokeTrackingTokenAction,
} from "./actions";

const orderId = "clxabcdefghijklmnopqrstuvw";

beforeEach(() => {
  mocks.deleteOrder.mockReset();
  mocks.getTrackingLink.mockReset();
  mocks.regenerateTrackingToken.mockReset();
  mocks.revokeTrackingToken.mockReset();
  process.env.APP_BASE_URL = "https://cym.example";
});

describe("getTrackingLinkAction", () => {
  it("devuelve el enlace activo sin exponer el token por separado", async () => {
    mocks.getTrackingLink.mockResolvedValue(
      "https://cym.example/s/token-activo",
    );

    await expect(getTrackingLinkAction(orderId)).resolves.toEqual({
      ok: true,
      trackingUrl: "https://cym.example/s/token-activo",
    });
    expect(mocks.getTrackingLink).toHaveBeenCalledWith(orderId);
  });

  it("no consulta una orden con id inválido", async () => {
    await expect(getTrackingLinkAction("../etc/passwd")).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
    expect(mocks.getTrackingLink).not.toHaveBeenCalled();
  });

  it("devuelve notFound si el enlace está revocado o no existe", async () => {
    mocks.getTrackingLink.mockResolvedValue(null);

    await expect(getTrackingLinkAction(orderId)).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
  });

  it("rechaza una sesión no autorizada", async () => {
    mocks.getTrackingLink.mockRejectedValue(new StaffAuthorizationError());

    await expect(getTrackingLinkAction(orderId)).resolves.toEqual({
      ok: false,
      code: "unauthorized",
    });
  });

  it("devuelve un error genérico sin exponer detalles internos", async () => {
    mocks.getTrackingLink.mockRejectedValue(new Error("fallo interno"));

    await expect(getTrackingLinkAction(orderId)).resolves.toEqual({
      ok: false,
      code: "generic",
    });
  });
});

describe("revokeTrackingTokenAction", () => {
  it("revoca el enlace y devuelve el resultado", async () => {
    mocks.revokeTrackingToken.mockResolvedValue({ revoked: true });

    await expect(revokeTrackingTokenAction(orderId)).resolves.toEqual({
      ok: true,
      revoked: true,
    });
    expect(mocks.revokeTrackingToken).toHaveBeenCalledWith(orderId);
  });

  it("informa que el enlace ya estaba revocado", async () => {
    mocks.revokeTrackingToken.mockResolvedValue({ revoked: false });

    await expect(revokeTrackingTokenAction(orderId)).resolves.toEqual({
      ok: true,
      revoked: false,
    });
  });

  it("rechaza una sesiÃ³n no autorizada", async () => {
    mocks.revokeTrackingToken.mockRejectedValue(new StaffAuthorizationError());

    await expect(revokeTrackingTokenAction(orderId)).resolves.toEqual({
      ok: false,
      code: "unauthorized",
    });
  });

  it("no consulta una orden con id invÃ¡lido", async () => {
    await expect(revokeTrackingTokenAction("../etc/passwd")).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
    expect(mocks.revokeTrackingToken).not.toHaveBeenCalled();
  });

  it("devuelve notFound cuando la orden no existe", async () => {
    mocks.revokeTrackingToken.mockRejectedValue(
      new OrderTokenNotFoundError(),
    );

    await expect(revokeTrackingTokenAction(orderId)).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
  });

  it("devuelve un error genÃ©rico sin exponer detalles internos", async () => {
    mocks.revokeTrackingToken.mockRejectedValue(new Error("fallo interno"));

    await expect(revokeTrackingTokenAction(orderId)).resolves.toEqual({
      ok: false,
      code: "generic",
    });
  });
});

describe("regenerateTrackingTokenAction", () => {
  it("regenera el enlace y devuelve la nueva URL y versiÃ³n", async () => {
    mocks.regenerateTrackingToken.mockResolvedValue({
      trackingToken: "token-nuevo",
    });

    await expect(
      regenerateTrackingTokenAction(orderId, 3),
    ).resolves.toEqual({
      ok: true,
      trackingUrl: "https://cym.example/s/token-nuevo",
      trackingTokenVersion: 4,
    });
    expect(mocks.regenerateTrackingToken).toHaveBeenCalledWith(orderId, 3);
  });

  it("no regenera si APP_BASE_URL no estÃ¡ configurada", async () => {
    delete process.env.APP_BASE_URL;

    await expect(
      regenerateTrackingTokenAction(orderId, 3),
    ).resolves.toEqual({
      ok: false,
      code: "config",
    });
    expect(mocks.regenerateTrackingToken).not.toHaveBeenCalled();
  });

  it("rechaza una sesiÃ³n no autorizada", async () => {
    mocks.regenerateTrackingToken.mockRejectedValue(
      new StaffAuthorizationError(),
    );

    await expect(
      regenerateTrackingTokenAction(orderId, 3),
    ).resolves.toEqual({
      ok: false,
      code: "unauthorized",
    });
  });

  it("no consulta una orden con id invÃ¡lido", async () => {
    await expect(
      regenerateTrackingTokenAction("../etc/passwd", 1),
    ).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
    expect(mocks.regenerateTrackingToken).not.toHaveBeenCalled();
  });

  it.each([
    ["conflicto de versiÃ³n", new TokenVersionConflictError()],
    ["versiÃ³n invÃ¡lida", new InvalidExpectedVersionError()],
  ])("devuelve conflicto ante %s", async (_label, error) => {
    mocks.regenerateTrackingToken.mockRejectedValue(error);

    await expect(
      regenerateTrackingTokenAction(orderId, 3),
    ).resolves.toEqual({
      ok: false,
      code: "conflict",
    });
  });

  it("devuelve notFound cuando la orden no existe", async () => {
    mocks.regenerateTrackingToken.mockRejectedValue(
      new OrderTokenNotFoundError(),
    );

    await expect(
      regenerateTrackingTokenAction(orderId, 3),
    ).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
  });

  it("devuelve un error genÃ©rico sin exponer detalles internos", async () => {
    mocks.regenerateTrackingToken.mockRejectedValue(new Error("fallo interno"));

    await expect(
      regenerateTrackingTokenAction(orderId, 3),
    ).resolves.toEqual({
      ok: false,
      code: "generic",
    });
  });
});

describe("deleteOrderAction", () => {
  it("elimina la orden usando el servicio autorizado", async () => {
    mocks.deleteOrder.mockResolvedValue({ deleted: true });

    await expect(deleteOrderAction(orderId)).resolves.toEqual({ ok: true });
    expect(mocks.deleteOrder).toHaveBeenCalledWith(orderId);
  });

  it("rechaza a personal aunque invoque la acciÃ³n directamente", async () => {
    mocks.deleteOrder.mockRejectedValue(new StaffAuthorizationError());

    await expect(deleteOrderAction(orderId)).resolves.toEqual({
      ok: false,
      code: "unauthorized",
    });
  });

  it("no elimina una orden con id invÃ¡lido", async () => {
    await expect(deleteOrderAction("../etc/passwd")).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
    expect(mocks.deleteOrder).not.toHaveBeenCalled();
  });

  it("devuelve notFound cuando la orden no existe o ya fue eliminada", async () => {
    mocks.deleteOrder.mockRejectedValue(new OrderNotFoundError());

    await expect(deleteOrderAction(orderId)).resolves.toEqual({
      ok: false,
      code: "notFound",
    });
  });

  it("devuelve un error genÃ©rico sin exponer detalles internos", async () => {
    mocks.deleteOrder.mockRejectedValue(new Error("fallo interno"));

    await expect(deleteOrderAction(orderId)).resolves.toEqual({
      ok: false,
      code: "generic",
    });
  });
});

