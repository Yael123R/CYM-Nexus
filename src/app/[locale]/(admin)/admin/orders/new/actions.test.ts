import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

const mocks = vi.hoisted(() => ({
  prisma: { marker: "prisma" },
  createOrder: vi.fn(),
  requireStaffRole: vi.fn(),
}));

vi.mock("@/lib/auth-staff-role", () => {
  class StaffAuthorizationError extends Error {
    constructor(message = "No autorizado.") {
      super(message);
      this.name = "StaffAuthorizationError";
    }
  }

  return {
    requireStaffRole: mocks.requireStaffRole,
    StaffAuthorizationError,
  };
});
vi.mock("@/lib/prisma", () => ({
  prisma: mocks.prisma,
}));
vi.mock("@/lib/orders/create-order", () => ({
  createOrder: mocks.createOrder,
}));

import { StaffAuthorizationError } from "@/lib/auth-staff-role";
import { createOrderInputSchema } from "@/lib/orders/order-validation";
import { createOrderAction } from "./actions";

const validInput = {
  type: "SERVICIO_TECNICO",
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "959 378 700",
  equipmentName: "Laptop",
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
};

const createdOrder = {
  id: "order-1",
  correlativo: 7,
  type: "SERVICIO_TECNICO",
  status: "INGRESADO",
  purchaseDocument: null,
  clientName: "Cliente de prueba",
  clientDocument: "12345678",
  clientWhatsapp: "+51959378700",
  clientEmail: null,
  equipmentName: "Laptop",
  equipmentBrand: "Lenovo",
  equipmentModel: "ThinkPad",
  equipmentSerial: "SERIE-1",
  accessories: ["CHARGER_CABLE"],
  accessoriesOther: null,
  physicalConditions: ["GOOD"],
  reportedIssue: "No enciende",
  observations: null,
  createdById: "actor-1",
  trackingTokenHash: "hash-interno",
  trackingTokenCreatedAt: new Date("2026-12-06T12:00:00.000Z"),
  trackingTokenRevokedAt: null,
  trackingTokenVersion: 1,
  createdAt: new Date("2026-12-06T12:00:00.000Z"),
  updatedAt: new Date("2026-12-06T12:00:00.000Z"),
};

beforeEach(() => {
  mocks.createOrder.mockReset();
  mocks.requireStaffRole.mockReset();
  mocks.requireStaffRole.mockResolvedValue({
    role: "personal",
    user: { id: "actor-1" },
  });
  mocks.createOrder.mockResolvedValue({
    order: createdOrder,
    trackingToken: "token-publico",
  });
  process.env.APP_BASE_URL = "https://cym.example";
});

describe("createOrderAction", () => {
  it("crea la orden usando el actor de la sesiÃ³n y devuelve un enlace de seguimiento", async () => {
    const result = await createOrderAction(validInput);

    expect(mocks.requireStaffRole).toHaveBeenCalledWith(
      "personal",
      "superadmin",
    );
    expect(mocks.createOrder).toHaveBeenCalledWith(
      mocks.prisma,
      "actor-1",
      validInput,
    );
    expect(result).toMatchObject({
      ok: true,
      trackingUrl: "https://cym.example/s/token-publico",
      order: {
        correlativo: 7,
        clientName: "Cliente de prueba",
        createdAt: "2026-12-06T12:00:00.000Z",
      },
    });
    if (result.ok) {
      expect(result.order).not.toHaveProperty("trackingTokenHash");
      expect(result.order).not.toHaveProperty("createdById");
    }
  });

  it("no crea la orden cuando la sesiÃ³n no estÃ¡ autorizada", async () => {
    mocks.requireStaffRole.mockRejectedValue(new StaffAuthorizationError());

    const result = await createOrderAction(validInput);

    expect(result).toEqual({ ok: false, code: "unauthorized" });
    expect(mocks.createOrder).not.toHaveBeenCalled();
  });

  it("devuelve errores de campo cuando la entrada no es vÃ¡lida", async () => {
    const validationError = createOrderInputSchema.safeParse({}).error;
    mocks.createOrder.mockRejectedValue(validationError);

    const result = await createOrderAction({});

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("validation");
      expect(result.fieldErrors?.clientName).toBeDefined();
      expect(result.fieldErrors?.clientDocument).toBeDefined();
    }
  });

  it("no crea la orden si APP_BASE_URL no estÃ¡ configurada", async () => {
    delete process.env.APP_BASE_URL;

    const result = await createOrderAction(validInput);

    expect(result).toEqual({ ok: false, code: "config" });
    expect(mocks.createOrder).not.toHaveBeenCalled();
  });

  it("devuelve un error genÃ©rico sin exponer detalles internos", async () => {
    mocks.createOrder.mockRejectedValue(new Error("fallo interno"));

    const result = await createOrderAction(validInput);

    expect(result).toEqual({ ok: false, code: "generic" });
  });
});

