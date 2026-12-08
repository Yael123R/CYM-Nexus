import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: { marker: "prisma" },
  getReceiptTrackingUrl: vi.fn(),
  regenerateForActor: vi.fn(),
  requireStaffRole: vi.fn(),
  revokeForActor: vi.fn(),
}));

vi.mock("@/lib/auth-staff-role", () => ({
  requireStaffRole: mocks.requireStaffRole,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: mocks.prisma,
}));
vi.mock("./tracking-token-lifecycle", () => ({
  regenerateTrackingTokenForActor: mocks.regenerateForActor,
  revokeTrackingTokenForActor: mocks.revokeForActor,
}));
vi.mock("./admin-order-receipt-tracking", () => ({
  getAdminOrderReceiptTrackingUrl: mocks.getReceiptTrackingUrl,
}));

import {
  getTrackingLink,
  regenerateTrackingToken,
  revokeTrackingToken,
} from "./tracking-token-service";

beforeEach(() => {
  mocks.requireStaffRole.mockReset();
  mocks.getReceiptTrackingUrl.mockReset();
  mocks.revokeForActor.mockReset();
  mocks.regenerateForActor.mockReset();
  mocks.requireStaffRole.mockResolvedValue({
    role: "personal",
    user: { id: "actor-1" },
  });
  mocks.getReceiptTrackingUrl.mockResolvedValue(
    "https://cym.example/s/token-activo",
  );
  mocks.revokeForActor.mockResolvedValue({ revoked: true });
  mocks.regenerateForActor.mockResolvedValue({ trackingToken: "token" });
});

describe("tracking token services", () => {
  it("obtiene el enlace activo solo para personal autorizado", async () => {
    await expect(getTrackingLink("order-1")).resolves.toBe(
      "https://cym.example/s/token-activo",
    );

    expect(mocks.requireStaffRole).toHaveBeenCalledWith(
      "personal",
      "superadmin",
    );
    expect(mocks.getReceiptTrackingUrl).toHaveBeenCalledWith(
      mocks.prisma,
      "order-1",
    );
  });

  it("devuelve null si el enlace no está disponible", async () => {
    mocks.getReceiptTrackingUrl.mockResolvedValue(null);

    await expect(getTrackingLink("order-1")).resolves.toBeNull();
  });

  it("no obtiene el enlace si la autorización falla", async () => {
    mocks.requireStaffRole.mockRejectedValue(new Error("No autorizado."));

    await expect(getTrackingLink("order-1")).rejects.toThrow("No autorizado.");

    expect(mocks.getReceiptTrackingUrl).not.toHaveBeenCalled();
  });

  it("revoca usando requireStaffRole y el actor de la sesión", async () => {
    await expect(revokeTrackingToken("order-1")).resolves.toEqual({
      revoked: true,
    });

    expect(mocks.requireStaffRole).toHaveBeenCalledWith(
      "personal",
      "superadmin",
    );
    expect(mocks.revokeForActor).toHaveBeenCalledWith(
      mocks.prisma,
      "order-1",
      "actor-1",
    );
  });

  it("regenera usando requireStaffRole y el actor de la sesión", async () => {
    await expect(regenerateTrackingToken("order-1", 3)).resolves.toEqual({
      trackingToken: "token",
    });

    expect(mocks.requireStaffRole).toHaveBeenCalledWith(
      "personal",
      "superadmin",
    );
    expect(mocks.regenerateForActor).toHaveBeenCalledWith(
      mocks.prisma,
      "order-1",
      "actor-1",
      3,
    );
  });

  it("no ejecuta la operación si la autorización falla", async () => {
    mocks.requireStaffRole.mockRejectedValue(new Error("No autorizado."));

    await expect(revokeTrackingToken("order-1")).rejects.toThrow(
      "No autorizado.",
    );
    await expect(regenerateTrackingToken("order-1", 1)).rejects.toThrow(
      "No autorizado.",
    );

    expect(mocks.revokeForActor).not.toHaveBeenCalled();
    expect(mocks.regenerateForActor).not.toHaveBeenCalled();
  });
});
