import "server-only";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { isStaffRole, type StaffRole } from "@/lib/auth-roles";

export async function getCurrentSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const roleValue = session.user.role as
    | string
    | string[]
    | null
    | undefined;
  const role = Array.isArray(roleValue) ? roleValue[0] : roleValue;

  return {
    ...session,
    role: isStaffRole(role) ? role : null,
  };
}

export type CurrentSession = NonNullable<
  Awaited<ReturnType<typeof getCurrentSession>>
>;

export type AuthenticatedStaffSession = CurrentSession & {
  role: StaffRole;
};

export async function requireStaffSession(): Promise<AuthenticatedStaffSession> {
  const session = await getCurrentSession();

  if (!session?.role) {
    const locale = (await getLocale()) as Locale;
    redirect({ href: "/admin/login", locale });
    throw new Error("No autorizado.");
  }

  return { ...session, role: session.role };
}
