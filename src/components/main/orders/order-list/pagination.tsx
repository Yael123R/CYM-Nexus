"use client";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "@/icons";
import {
  buildAdminOrderListHref,
  type AdminOrderListFilters,
  type AdminOrderListResult,
} from "@/lib/orders/admin-order-list";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface OrderPaginationProps {
  filters: AdminOrderListFilters;
  result: AdminOrderListResult;
}

const disabledClass = "pointer-events-none opacity-50";

export default function OrderPagination({
  filters,
  result,
}: OrderPaginationProps) {
  const t = useTranslations("orders");
  const hasPrevious = result.page > 1;
  const hasNext = result.page < result.pageCount;

  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-gray-800">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {t("list.pagination.summary", { count: result.total })}
      </p>

      <div className="flex items-center gap-2">
        {hasPrevious ? (
          <Link
            href={buildAdminOrderListHref({ ...filters, page: result.page - 1 })}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            <ChevronLeftIcon className="size-4 rtl:rotate-180" />
            {t("list.pagination.previous")}
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              disabledClass,
            )}
          >
            <ChevronLeftIcon className="size-4 rtl:rotate-180" />
            {t("list.pagination.previous")}
          </span>
        )}

        <span className="px-2 text-sm text-gray-600 dark:text-gray-300">
          {t("list.pagination.page", {
            page: result.page,
            total: result.pageCount,
          })}
        </span>

        {hasNext ? (
          <Link
            href={buildAdminOrderListHref({ ...filters, page: result.page + 1 })}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            {t("list.pagination.next")}
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              disabledClass,
            )}
          >
            {t("list.pagination.next")}
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </span>
        )}
      </div>
    </div>
  );
}
