import { describe, expect, it } from "vitest";

import { canCreateOrders } from "./order-access";

describe("canCreateOrders", () => {
  it.each(["administracion", "recepcion"] as const)(
    "permite crear órdenes al rol %s",
    (role) => {
      expect(canCreateOrders(role)).toBe(true);
    },
  );

  it.each(["tecnico", "caja", "logistica"] as const)(
    "oculta la creación de órdenes al rol %s",
    (role) => {
      expect(canCreateOrders(role)).toBe(false);
    },
  );
});
