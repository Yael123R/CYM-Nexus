"use server";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { isStaffRole } from "@/lib/auth-roles";
import { loginSchema, type LoginFormData } from "@/lib/auth-validation";

export type LoginActionError =
  | "invalidCredentials"
  | "invalidRole"
  | "unexpected";

export type LoginActionResult = {
  error?: LoginActionError;
};

export async function loginAction(
  data: LoginFormData,
): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(data);

  if (!parsed.success) {
    return { error: "invalidCredentials" };
  }

  let result;

  try {
    result = await auth.api.signInEmail({
      body: {
        email: parsed.data.email.toLowerCase(),
        password: parsed.data.password,
        rememberMe: parsed.data.remember,
      },
      headers: await headers(),
    });
  } catch {
    return { error: "invalidCredentials" };
  }

  const roleValue = (result.user as { role?: string | string[] | null }).role;
  const role = Array.isArray(roleValue) ? roleValue[0] : roleValue;

  if (!isStaffRole(role)) {
    await auth.api.signOut({ headers: await headers() }).catch(() => undefined);
    return { error: "invalidRole" };
  }

  const locale = (await getLocale()) as Locale;
  redirect({ href: "/admin", locale });

  return { error: "unexpected" };
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() }).catch(() => undefined);

  const locale = (await getLocale()) as Locale;
  redirect({ href: "/admin/login", locale });
}
