"use client";

import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { InboxIcon, PlusIcon } from "@/icons";
import type {
  AdminOrderListFilters,
  AdminOrderListResult,
} from "@/lib/orders/admin-order-list";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import OrderFilters from "./filters";
import OrderRow from "./order-row";
import OrderPagination from "./pagination";

interface OrderListProps {
  filters: AdminOrderListFilters;
  result: AdminOrderListResult;
  canCreate: boolean;
}

export default function OrderList({
  filters,
  result,
  canCreate,
}: OrderListProps) {
  const t = useTranslations("orders");
  const hasItems = result.items.length > 0;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-col gap-3 px-4 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
            {t("list.title")}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t("list.description")}
          </p>
        </div>

        {canCreate && (
          <Link
            href="/admin/orders/new"
            className={cn(buttonVariants({ size: "sm" }), "w-fit")}
          >
            <PlusIcon className="size-4" />
            {t("list.newOrder")}
          </Link>
        )}
      </div>

      <OrderFilters filters={filters} />

      {hasItems ? (
        <>
          <div className="w-full overflow-x-auto">
            <Table className="min-w-[64rem]">
              <TableHeader className="border-b border-gray-100 dark:border-gray-800">
                <TableRow>
                  <TableCell
                    isHeader
                    className="py-3 ps-4 text-start text-xs font-medium text-gray-500 sm:ps-6 dark:text-gray-400"
                  >
                    {t("list.columns.order")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.date")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.client")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.document")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.equipment")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.serial")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.type")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 text-start text-xs font-medium text-gray-500 dark:text-gray-400"
                  >
                    {t("list.columns.status")}
                  </TableCell>
                  <TableCell
                    isHeader
                    className="py-3 pe-4 text-end text-xs font-medium text-gray-500 sm:pe-6 dark:text-gray-400"
                  >
                    {t("list.columns.actions")}
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {result.items.map((order) => (
                  <OrderRow key={order.id} order={order} />
                ))}
              </TableBody>
            </Table>
          </div>

          <OrderPagination filters={filters} result={result} />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500">
            <InboxIcon className="size-7" />
          </span>
          <h4 className="mt-4 text-base font-medium text-gray-800 dark:text-white/90">
            {t("list.empty.title")}
          </h4>
          <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
            {t("list.empty.description")}
          </p>
        </div>
      )}
    </section>
  );
}
