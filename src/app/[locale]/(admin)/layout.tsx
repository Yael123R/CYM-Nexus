import { requireStaffSession } from "@/lib/auth-session";

import AdminShell from "./admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireStaffSession();

  return <AdminShell>{children}</AdminShell>;
}
