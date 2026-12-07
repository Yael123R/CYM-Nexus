"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrderType } from "@/generated/prisma/enums";
import { Link, usePathname } from "@/i18n/navigation";
import { SearchIcon } from "@/icons";
import type { AdminOrderListFilters } from "@/lib/orders/admin-order-list";
import {
  getOrderStatusKey,
  ORDER_STATUS_FILTER_OPTIONS,
} from "@/lib/orders/order-status";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface OrderFiltersProps {
  filters: AdminOrderListFilters;
}

export default function OrderFilters({ filters }: OrderFiltersProps) {
  const t = useTranslations("orders");
  const pathname = usePathname();
  const hasFilters = Boolean(filters.q || filters.type || filters.status);

  return (
    <form
      action={pathname}
      method="get"
      className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:p-6 lg:flex-row lg:items-center dark:border-gray-800"
    >
      <Input
        name="q"
        defaultValue={filters.q}
        placeholder={t("list.searchPlaceholder")}
        aria-label={t("list.searchPlaceholder")}
        className="lg:max-w-md"
      />

      <select
        name="type"
        defaultValue={filters.type ?? ""}
        aria-label={t("list.filters.type")}
        className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 lg:w-52 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
      >
        <option value="">{t("list.filters.allTypes")}</option>
        <option value={OrderType.SERVICIO_TECNICO}>
          {t("types.service")}
        </option>
        <option value={OrderType.GARANTIA_RMA}>{t("types.guarantee")}</option>
      </select>

      <select
        name="status"
        defaultValue={filters.status ?? ""}
        aria-label={t("list.filters.status")}
        className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 lg:w-52 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
      >
        <option value="">{t("list.filters.allStatuses")}</option>
        {ORDER_STATUS_FILTER_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {t(`statuses.${getOrderStatusKey(status)}`)}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          <SearchIcon className="size-4" />
          {t("list.search")}
        </Button>
        {hasFilters && (
          <Link
            href="/admin/ordenes"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            {t("list.clear")}
          </Link>
        )}
      </div>
    </form>
  );
}
