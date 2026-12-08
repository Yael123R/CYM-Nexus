import { requireStaffSession } from "@/lib/auth-session";

import AdminShell from "./admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireStaffSession();

  return (
    <AdminShell
      role={session.role}
      userName={session.user.name}
      userEmail={session.user.email}
    >
      {children}
    </AdminShell>
  );
}
