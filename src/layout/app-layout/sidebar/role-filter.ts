import type { StaffRole } from "@/lib/auth-roles";

import type { NavItem } from "./types";

export function canAccessNavItem(item: NavItem, role: StaffRole): boolean {
  return !item.roles || item.roles.includes(role);
}
