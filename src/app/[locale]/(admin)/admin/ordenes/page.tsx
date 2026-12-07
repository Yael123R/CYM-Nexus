import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import PageBreadcrumb from "@/components/common/page-breadcrumb";
import OrderList from "@/components/main/orders/order-list";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { STAFF_ROLES } from "@/lib/auth-roles";
import {
  requireStaffRole,
  StaffAuthorizationError,
} from "@/lib/auth-staff-role";
import {
  listAdminOrders,
  parseAdminOrderListParams,
} from "@/lib/orders/admin-order-list";
import { canCreateOrders } from "@/lib/orders/order-access";
import { prisma } from "@/lib/prisma";

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: OrdersPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "orders" });

  return {
    title: t("list.title"),
    description: t("list.description"),
  };
}

export default async function OrdersPage({
  params,
  searchParams,
}: OrdersPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  let session;

  try {
    session = await requireStaffRole(...STAFF_ROLES);
  } catch (error) {
    if (error instanceof StaffAuthorizationError) {
      redirect({ href: "/admin", locale: locale as Locale });
    }

    throw error;
  }

  const t = await getTranslations("orders");
  const filters = parseAdminOrderListParams(await searchParams);
  const result = await listAdminOrders(prisma, filters);

  return (
    <div>
      <PageBreadcrumb pageTitle={t("list.title")} />
      <OrderList
        filters={filters}
        result={result}
        canCreate={canCreateOrders(session.role)}
      />
    </div>
  );
}
