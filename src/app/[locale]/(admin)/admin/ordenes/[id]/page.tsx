import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import PageBreadcrumb from "@/components/common/page-breadcrumb";
import OrderDetail from "@/components/main/orders/order-detail";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { STAFF_ROLES } from "@/lib/auth-roles";
import {
  requireStaffRole,
  StaffAuthorizationError,
} from "@/lib/auth-staff-role";
import { getAdminOrderDetailById } from "@/lib/orders/admin-order-detail";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import { prisma } from "@/lib/prisma";

interface OrderDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "orders" });

  return {
    title: t("detail.title"),
  };
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const session = await requireStaffRole(...STAFF_ROLES).catch((error) => {
    if (error instanceof StaffAuthorizationError) {
      redirect({ href: "/admin", locale: locale as Locale });
    }

    throw error;
  });

  const order = await getAdminOrderDetailById(prisma, id);

  if (!order) {
    notFound();
  }

  const t = await getTranslations("orders");
  const pageTitle = t("detail.orderNumber", {
    number: formatCorrelativo(order.correlativo),
  });

  return (
    <div>
      <PageBreadcrumb pageTitle={pageTitle} />
      <OrderDetail
        order={order}
        canDeleteOrder={session.role === "superadmin"}
        canAdvanceStatus={
          session.role === "personal" || session.role === "superadmin"
        }
      />
    </div>
  );
}
