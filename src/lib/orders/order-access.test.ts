import { describe, expect, it } from "vitest";

import type { StaffRole } from "@/lib/auth-roles";

import { canCreateOrders } from "./order-access";

describe("canCreateOrders", () => {
  it.each(["personal", "superadmin"] as const)(
    "permite crear órdenes al rol %s",
    (role) => {
      expect(canCreateOrders(role)).toBe(true);
    },
  );

  it.each(["cliente", "admin", "usuario"] as const)(
    "oculta la creación de órdenes a un rol desconocido: %s",
    (role) => {
      expect(canCreateOrders(role as StaffRole)).toBe(false);
    },
  );
});
