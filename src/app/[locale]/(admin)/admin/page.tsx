import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import OperationsDashboard from "@/components/main/dashboard/operations";
import { STAFF_ROLES } from "@/lib/auth-roles";
import { requireStaffRole } from "@/lib/auth-staff-role";
import { getAdminDashboardData } from "@/lib/orders/admin-order-dashboard";
import { canCreateOrders } from "@/lib/orders/order-access";
import { prisma } from "@/lib/prisma";

interface AdminHomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: AdminHomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "adminDashboard" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function AdminHomePage({ params }: AdminHomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await requireStaffRole(...STAFF_ROLES);
  const data = await getAdminDashboardData(prisma);

  return (
    <OperationsDashboard
      data={data}
      userName={session.user.name}
      canCreateOrder={canCreateOrders(session.role)}
    />
  );
}
