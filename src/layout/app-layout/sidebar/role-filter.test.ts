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
    expect(canAccessNavItem(item(), "personal")).toBe(true);
  });

  it("permite los ítems al rol autorizado", () => {
    expect(canAccessNavItem(item(["personal", "superadmin"]), "superadmin"))
      .toBe(true);
  });

  it("oculta los ítems a un rol no autorizado", () => {
    expect(canAccessNavItem(item(["personal"]), "superadmin")).toBe(false);
  });
});
