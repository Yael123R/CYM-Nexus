"use client";

import { Link } from "@/i18n/navigation";
import { TableCell, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { EyeIcon } from "@/icons";
import type { AdminOrderListItem } from "@/lib/orders/admin-order-list";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import {
  getOrderStatusKey,
  getOrderStatusTone,
} from "@/lib/orders/order-status";
import { OrderType } from "@/generated/prisma/enums";
import { formatDate } from "@/utils";
import { useTranslations } from "next-intl";

interface OrderRowProps {
  order: AdminOrderListItem;
}

export default function OrderRow({ order }: OrderRowProps) {
  const t = useTranslations("orders");
  const typeKey = order.type === OrderType.GARANTIA_RMA ? "guarantee" : "service";
  const statusKey = getOrderStatusKey(order.status);

  return (
    <TableRow className="transition-colors hover:bg-gray-50/70 dark:hover:bg-white/2">
      <TableCell className="py-3 ps-4 text-start sm:ps-6">
        <Link
          href={`/admin/ordenes/${order.id}`}
          className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          {formatCorrelativo(order.correlativo)}
        </Link>
      </TableCell>
      <TableCell className="py-3 text-start text-sm whitespace-nowrap text-gray-600 dark:text-gray-300">
        {formatDate(order.createdAt)}
      </TableCell>
      <TableCell className="py-3 text-start text-sm font-medium text-gray-800 dark:text-white/90">
        {order.clientName}
      </TableCell>
      <TableCell className="py-3 text-start text-sm whitespace-nowrap text-gray-600 dark:text-gray-300">
        {order.clientDocument}
      </TableCell>
      <TableCell className="py-3 text-start text-sm text-gray-600 dark:text-gray-300">
        {order.equipmentName}
      </TableCell>
      <TableCell className="py-3 text-start text-sm whitespace-nowrap text-gray-600 dark:text-gray-300">
        {order.equipmentSerial ?? "—"}
      </TableCell>
      <TableCell className="py-3 text-start text-sm whitespace-nowrap text-gray-600 dark:text-gray-300">
        {t(`types.${typeKey}`)}
      </TableCell>
      <TableCell className="py-3 text-start">
        <StatusBadge
          status={getOrderStatusTone(order.status)}
          label={t(`statuses.${statusKey}`)}
        />
      </TableCell>
      <TableCell className="py-3 pe-4 text-end sm:pe-6">
        <Link
          href={`/admin/ordenes/${order.id}`}
          aria-label={`${t("list.view")}: ${formatCorrelativo(order.correlativo)}`}
          title={t("list.view")}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        >
          <EyeIcon className="size-4" />
        </Link>
      </TableCell>
    </TableRow>
  );
}
