"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { StaffRole } from "@/lib/auth-roles";
import AppHeader from "@/layout/app-layout/header";
import AppSidebar from "@/layout/app-layout/sidebar";

export default function AdminShell({
  children,
  role,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  role: StaffRole;
  userName: string;
  userEmail: string;
}) {
  return (
    <SidebarProvider>
      <AppSidebar role={role} />

      <SidebarInset>
        <AppHeader userName={userName} userEmail={userEmail} />

        <div className="mx-auto w-full max-w-(--breakpoint-2xl) p-4 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
