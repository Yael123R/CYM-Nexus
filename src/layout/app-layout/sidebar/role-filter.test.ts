import { describe, expect, it } from "vitest";

import type { NavItem } from "./types";
import { canAccessNavItem } from "./role-filter";

const item = (roles?: NavItem["roles"]): NavItem => ({
  key: "test",
  icon: null,
  path: "/test",
  roles,
});

describe("canAccessNavItem", () => {
  it("permite los ítems sin restricción de rol", () => {
    expect(canAccessNavItem(item(), "tecnico")).toBe(true);
  });

  it("permite los ítems al rol autorizado", () => {
    expect(canAccessNavItem(item(["administracion", "recepcion"]), "recepcion"))
      .toBe(true);
  });

  it("oculta los ítems a un rol no autorizado", () => {
    expect(canAccessNavItem(item(["administracion", "recepcion"]), "tecnico"))
      .toBe(false);
  });
});
