import type { StaffRole } from "@/lib/auth-roles";

export function canCreateOrders(role: StaffRole): boolean {
  return role === "personal" || role === "superadmin";
}
