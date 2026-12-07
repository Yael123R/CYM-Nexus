import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  prisma: { marker: "prisma" },
  requireStaffRole: vi.fn(),
  softDeleteForActor: vi.fn(),
}));

vi.mock("@/lib/auth-staff-role", () => ({
  requireStaffRole: mocks.requireStaffRole,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: mocks.prisma,
}));
vi.mock("./delete-order", () => ({
  softDeleteOrderForActor: mocks.softDeleteForActor,
}));

import { deleteOrder } from "./delete-order-service";

beforeEach(() => {
  mocks.requireStaffRole.mockReset();
  mocks.softDeleteForActor.mockReset();
  mocks.requireStaffRole.mockResolvedValue({
    role: "superadmin",
    user: { id: "superadmin-1" },
  });
  mocks.softDeleteForActor.mockResolvedValue({ deleted: true });
});

describe("deleteOrder", () => {
  it("exige el rol superadmin y usa el actor de la sesión", async () => {
    await expect(deleteOrder("order-1")).resolves.toEqual({ deleted: true });

    expect(mocks.requireStaffRole).toHaveBeenCalledWith("superadmin");
    expect(mocks.softDeleteForActor).toHaveBeenCalledWith(
      mocks.prisma,
      "order-1",
      "superadmin-1",
    );
  });

  it("no elimina si el rol no está autorizado", async () => {
    mocks.requireStaffRole.mockRejectedValue(new Error("No autorizado."));

    await expect(deleteOrder("order-1")).rejects.toThrow("No autorizado.");
    expect(mocks.softDeleteForActor).not.toHaveBeenCalled();
  });
});
