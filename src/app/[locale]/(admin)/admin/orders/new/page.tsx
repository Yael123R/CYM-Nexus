import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import PageBreadcrumb from "@/components/common/page-breadcrumb";
import NewOrder from "@/components/main/orders/new-order";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { STAFF_ROLES } from "@/lib/auth-roles";
import {
  requireStaffRole,
  StaffAuthorizationError,
} from "@/lib/auth-staff-role";

import { createOrderAction } from "./actions";

interface NewOrderPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: NewOrderPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "orders" });

  return {
    title: t("new.title"),
    description: t("new.description"),
  };
}

export default async function NewOrderPage({ params }: NewOrderPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  try {
    await requireStaffRole(...STAFF_ROLES);
  } catch (error) {
    if (error instanceof StaffAuthorizationError) {
      redirect({ href: "/admin", locale: locale as Locale });
    }

    throw error;
  }

  const t = await getTranslations("orders");

  return (
    <div>
      <div className="print:hidden">
        <PageBreadcrumb pageTitle={t("new.title")} />
      </div>
      <NewOrder createOrderAction={createOrderAction} />
    </div>
  );
}
