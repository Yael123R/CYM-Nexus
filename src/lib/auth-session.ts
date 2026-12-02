import "server-only";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { isStaffRole } from "@/lib/auth-roles";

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

export async function requireStaffSession() {
  const session = await getCurrentSession();

  if (!session || !session.role) {
    const locale = (await getLocale()) as Locale;
    redirect({ href: "/admin/login", locale });
  }

  return session;
}
