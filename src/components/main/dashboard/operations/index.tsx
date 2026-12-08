import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  BoxIcon,
  CheckCircleIcon,
  ClockIcon,
  FileIcon,
  PlusIcon,
} from "@/icons";
import type { AdminDashboardData } from "@/lib/orders/admin-order-dashboard";
import {
  getOrderStatusKey,
  isTerminalOrderStatus,
  ORDER_STATUS_FILTER_OPTIONS,
} from "@/lib/orders/order-status";
import { cn } from "@/utils";
import { getTranslations } from "next-intl/server";

import MetricCard from "./metric-card";
import RecentOrders from "./recent-orders";
import StatusOverview, { type StatusOverviewRow } from "./status-overview";

interface OperationsDashboardProps {
  data: AdminDashboardData;
  userName: string;
  canCreateOrder: boolean;
}

export default async function OperationsDashboard({
  data,
  userName,
  canCreateOrder,
}: OperationsDashboardProps) {
  const t = await getTranslations("adminDashboard");
  const ordersT = await getTranslations("orders");

  const statusRows: StatusOverviewRow[] = ORDER_STATUS_FILTER_OPTIONS.map(
    (status) => ({
      status,
      label: ordersT(`statuses.${getOrderStatusKey(status)}`),
      count: data.statusCounts[status],
    }),
  ).filter((row) => row.count > 0 && !isTerminalOrderStatus(row.status));

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-gray-800 dark:bg-white/3">
        <div>
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">
            {t("eyebrow")}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
            {t("welcome", { name: userName })}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
            {t("description")}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {canCreateOrder ? (
            <Link
              href="/admin/orders/new"
              className={cn(buttonVariants({ size: "sm" }), "w-fit")}
            >
              <PlusIcon className="size-4" />
              {t("newOrder")}
            </Link>
          ) : null}
          <Link
            href="/admin/ordenes"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-fit",
            )}
          >
            {t("viewOrders")}
          </Link>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={t("metrics.active")}
          value={data.activeCount}
          hint={t("metrics.activeHint")}
          icon={<FileIcon className="size-5" />}
          accent="brand"
        />
        <MetricCard
          label={t("metrics.service")}
          value={data.serviceActiveCount}
          hint={t("metrics.serviceHint")}
          icon={<BoxIcon className="size-5" />}
          accent="blue"
        />
        <MetricCard
          label={t("metrics.guarantee")}
          value={data.guaranteeActiveCount}
          hint={t("metrics.guaranteeHint")}
          icon={<ClockIcon className="size-5" />}
          accent="amber"
        />
        <MetricCard
          label={t("metrics.ready")}
          value={data.readyCount}
          hint={t("metrics.readyHint")}
          icon={<CheckCircleIcon className="size-5" />}
          accent="green"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <StatusOverview
          title={t("status.title")}
          description={t("status.description")}
          rows={statusRows}
          total={data.activeCount}
          emptyLabel={t("status.empty")}
        />

        <RecentOrders
          title={t("recent.title")}
          description={t("recent.description")}
          viewAllLabel={t("recent.viewAll")}
          emptyTitle={t("recent.emptyTitle")}
          emptyDescription={t("recent.emptyDescription")}
          orders={data.recentOrders}
        />
      </div>
    </div>
  );
}
