"use client";

import { Link } from "@/i18n/navigation";
import { ArrowRightIcon, InboxIcon } from "@/icons";
import type { DashboardRecentOrder } from "@/lib/orders/admin-order-dashboard";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import {
  getOrderStatusKey,
  getOrderStatusTone,
} from "@/lib/orders/order-status";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/utils";
import { useTranslations } from "next-intl";

interface RecentOrdersProps {
  title: string;
  description: string;
  viewAllLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  orders: DashboardRecentOrder[];
}

export default function RecentOrders({
  title,
  description,
  viewAllLabel,
  emptyTitle,
  emptyDescription,
  orders,
}: RecentOrdersProps) {
  const t = useTranslations("orders");

  return (
    <section className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-col gap-3 px-4 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-medium text-gray-800 dark:text-white/90">
            {title}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {description}
          </p>
        </div>
        <Link
          href="/admin/ordenes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
        >
          {viewAllLabel}
          <ArrowRightIcon className="size-4 rtl:rotate-180" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500">
            <InboxIcon className="size-6" />
          </span>
          <p className="mt-4 text-sm font-medium text-gray-800 dark:text-white/90">
            {emptyTitle}
          </p>
          <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 border-t border-gray-100 dark:divide-gray-800 dark:border-gray-800">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/admin/ordenes/${order.id}`}
                className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:hover:bg-white/3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">
                    {formatCorrelativo(order.correlativo)}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-gray-800 dark:text-white/90">
                    {order.clientName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
                    {order.equipmentName}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <StatusBadge
                    status={getOrderStatusTone(order.status)}
                    label={t(`statuses.${getOrderStatusKey(order.status)}`)}
                  />
                  <span className="text-xs whitespace-nowrap text-gray-500 dark:text-gray-400">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
