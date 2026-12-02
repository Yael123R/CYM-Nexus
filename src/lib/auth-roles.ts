export const STAFF_ROLES = [
  "administracion",
  "recepcion",
  "tecnico",
  "caja",
  "logistica",
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export const DEFAULT_STAFF_ROLE: StaffRole = "recepcion";

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  administracion: "Administración",
  recepcion: "Recepción",
  tecnico: "Técnico",
  caja: "Caja",
  logistica: "Logística",
};

export function isStaffRole(value: unknown): value is StaffRole {
  return (
    typeof value === "string" &&
    (STAFF_ROLES as readonly string[]).includes(value)
  );
}
