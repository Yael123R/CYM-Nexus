import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import PageBreadcrumb from "@/components/common/page-breadcrumb";
import OrderReceipt from "@/components/main/orders/new-order/order-receipt";
import OrderReceiptActions from "@/components/main/orders/order-receipt/actions";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { STAFF_ROLES } from "@/lib/auth-roles";
import {
  requireStaffRole,
  StaffAuthorizationError,
} from "@/lib/auth-staff-role";
import { getAdminOrderReceiptById } from "@/lib/orders/admin-order-receipt";
import { getAdminOrderReceiptTrackingUrl } from "@/lib/orders/admin-order-receipt-tracking";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface OrderReceiptPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({
  params,
}: OrderReceiptPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "orders" });

  return {
    title: t("receipt.title"),
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function OrderReceiptPage({
  params,
}: OrderReceiptPageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  try {
    await requireStaffRole(...STAFF_ROLES);
  } catch (error) {
    if (error instanceof StaffAuthorizationError) {
      redirect({ href: "/admin", locale: locale as Locale });
    }

    throw error;
  }

  const order = await getAdminOrderReceiptById(prisma, id);

  if (!order) {
    notFound();
  }

  const trackingUrl = await getAdminOrderReceiptTrackingUrl(prisma, id);

  const t = await getTranslations("orders");
  const pageTitle = t("detail.orderNumber", {
    number: formatCorrelativo(order.correlativo),
  });

  return (
    <div>
      <div className="print:hidden">
        <PageBreadcrumb pageTitle={pageTitle} />

        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-gray-800 dark:bg-white/3">
          <p className="max-w-2xl text-sm leading-6 text-gray-600 dark:text-gray-300">
            {t("receipt.existingDescription")}
          </p>
          <OrderReceiptActions orderId={id} />
        </div>
      </div>

      <OrderReceipt order={order} trackingUrl={trackingUrl} />
    </div>
  );
}
