import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: { marker: "prisma" },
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

import {
  regenerateTrackingToken,
  revokeTrackingToken,
} from "./tracking-token-service";

beforeEach(() => {
  mocks.requireStaffRole.mockReset();
  mocks.revokeForActor.mockReset();
  mocks.regenerateForActor.mockReset();
  mocks.requireStaffRole.mockResolvedValue({
    role: "recepcion",
    user: { id: "actor-1" },
  });
  mocks.revokeForActor.mockResolvedValue({ revoked: true });
  mocks.regenerateForActor.mockResolvedValue({ trackingToken: "token" });
});

describe("tracking token services", () => {
  it("revoca usando requireStaffRole y el actor de la sesión", async () => {
    await expect(revokeTrackingToken("order-1")).resolves.toEqual({
      revoked: true,
    });

    expect(mocks.requireStaffRole).toHaveBeenCalledWith(
      "administracion",
      "recepcion",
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
      "administracion",
      "recepcion",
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
