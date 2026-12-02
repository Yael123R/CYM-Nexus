import type { Metadata } from "next";
import { getLocale } from "next-intl/server";

import AdminLogin from "@/components/full-width-pages/auth/admin-login";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCurrentSession } from "@/lib/auth-session";

export const metadata: Metadata = {
  title: "Iniciar sesión | CYM",
  description: "Acceso al panel administrativo de CYM Computadoras e Ingeniería.",
};

export default async function AdminLoginPage() {
  const session = await getCurrentSession();

  if (session?.role) {
    const locale = (await getLocale()) as Locale;
    redirect({ href: "/admin", locale });
  }

  return <AdminLogin />;
}
