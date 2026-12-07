import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  getSession: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: mocks.getSession,
    },
  },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: mocks.findUnique,
    },
  },
}));

import { requireStaffRole } from "./auth-staff-role";

const session = {
  session: { id: "session-1" },
  user: {
    id: "user-1",
    email: "staff@example.test",
    name: "Staff",
    role: "personal",
  },
};

beforeEach(() => {
  mocks.getSession.mockReset();
  mocks.findUnique.mockReset();
  mocks.getSession.mockResolvedValue(session);
  mocks.findUnique.mockResolvedValue({
    role: "personal",
    banned: false,
    banExpires: null,
  });
});

describe("requireStaffRole", () => {
  it.each(["personal", "superadmin"] as const)(
    "acepta el rol %s",
    async (role) => {
      mocks.findUnique.mockResolvedValue({
        role,
        banned: false,
        banExpires: null,
      });

      await expect(
        requireStaffRole("personal", "superadmin"),
      ).resolves.toMatchObject({ role, user: { id: "user-1" } });
    },
  );

  it("rechaza una sesión ausente", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).rejects.toThrow();
  });

  it("rechaza un rol no permitido", async () => {
    mocks.findUnique.mockResolvedValue({
      role: "cliente",
      banned: false,
      banExpires: null,
    });

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).rejects.toThrow();
  });

  it("rechaza un rol del cliente aunque la sesión diga otro rol", async () => {
    mocks.getSession.mockResolvedValue({
      ...session,
      user: { ...session.user, role: "superadmin" },
    });
    mocks.findUnique.mockResolvedValue({
      role: "cliente",
      banned: false,
      banExpires: null,
    });

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).rejects.toThrow();
  });

  it("rechaza un usuario con ban activo sin expiración", async () => {
    mocks.findUnique.mockResolvedValue({
      role: "personal",
      banned: true,
      banExpires: null,
    });

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).rejects.toThrow();
  });

  it("rechaza un usuario con ban activo con expiración futura", async () => {
    mocks.findUnique.mockResolvedValue({
      role: "personal",
      banned: true,
      banExpires: new Date(Date.now() + 60_000),
    });

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).rejects.toThrow();
  });

  it("permite un ban vencido", async () => {
    mocks.findUnique.mockResolvedValue({
      role: "personal",
      banned: true,
      banExpires: new Date(Date.now() - 60_000),
    });

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).resolves.toMatchObject({ role: "personal" });
  });

  it("rechaza un usuario inexistente en la base", async () => {
    mocks.findUnique.mockResolvedValue(null);

    await expect(
      requireStaffRole("personal", "superadmin"),
    ).rejects.toThrow();
  });
});
