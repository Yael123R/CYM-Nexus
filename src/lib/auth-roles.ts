export const STAFF_ROLES = ["personal", "superadmin"] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export const DEFAULT_STAFF_ROLE: StaffRole = "personal";

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  personal: "Personal",
  superadmin: "Superadministrador",
};

export function isStaffRole(value: unknown): value is StaffRole {
  return (
    typeof value === "string" &&
    (STAFF_ROLES as readonly string[]).includes(value)
  );
}
