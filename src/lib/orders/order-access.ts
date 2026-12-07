import type { StaffRole } from "@/lib/auth-roles";

export function canCreateOrders(role: StaffRole): boolean {
  return role === "administracion" || role === "recepcion";
}
