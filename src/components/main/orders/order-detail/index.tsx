"use client";

import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Accessory,
  OrderType,
  PhysicalCondition,
} from "@/generated/prisma/enums";
import { Link } from "@/i18n/navigation";
import { ArrowLeftIcon, PrinterIcon } from "@/icons";
import type { AdminOrderDetail } from "@/lib/orders/admin-order-detail";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import {
  getNextOrderStatus,
  getOrderStatusKey,
  getOrderStatusTone,
} from "@/lib/orders/order-status";
import { cn, formatDate } from "@/utils";
import { useTranslations } from "next-intl";
import DeleteOrderAction from "./delete-order-action";
import DetailRow from "./detail-row";
import StatusAdvanceAction from "./status-advance-action";
import TrackingLinkActions from "./tracking-link-actions";

const accessoryLabelKeys: Record<Accessory, string> = {
  [Accessory.CHARGER_CABLE]: "accessories.chargerCable",
  [Accessory.BATTERY]: "accessories.battery",
  [Accessory.CASE_BAG]: "accessories.caseBag",
  [Accessory.BOX]: "accessories.box",
};

const conditionLabelKeys: Record<PhysicalCondition, string> = {
  [PhysicalCondition.GOOD]: "conditions.good",
  [PhysicalCondition.SCRATCHES]: "conditions.scratches",
  [PhysicalCondition.DENTS_CRACKS]: "conditions.dentsCracks",
  [PhysicalCondition.MISSING_PARTS]: "conditions.missingParts",
};

interface OrderDetailProps {
  order: AdminOrderDetail;
  canDeleteOrder: boolean;
  canAdvanceStatus: boolean;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3">
      <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
        {title}
      </h3>
      <dl className="mt-3">{children}</dl>
    </section>
  );
}

function TagList({
  values,
  empty,
}: {
  values: string[];
  empty: string;
}) {
  if (values.length === 0) {
    return <span>{empty}</span>;
  }

  return (
    <span className="flex flex-wrap gap-1.5">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="inline-flex rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
        >
          {value}
        </span>
      ))}
    </span>
  );
}

export default function OrderDetail({
  order,
  canDeleteOrder,
  canAdvanceStatus,
}: OrderDetailProps) {
  const t = useTranslations("orders");
  const typeKey = order.type === OrderType.GARANTIA_RMA ? "guarantee" : "service";
  const statusKey = getOrderStatusKey(order.status);
  const nextStatus = getNextOrderStatus(order.type, order.status);
  const none = t("detail.none");
  const orderNumber = formatCorrelativo(order.correlativo);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-gray-800 dark:bg-white/3">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("detail.title")}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h3 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
              {t("detail.orderNumber", { number: orderNumber })}
            </h3>
            <StatusBadge
              status={getOrderStatusTone(order.status)}
              label={t(`statuses.${statusKey}`)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/admin/ordenes/${order.id}/comprobante`}
            className={cn(buttonVariants({ size: "sm" }), "w-fit")}
          >
            <PrinterIcon className="size-4" />
            {t("detail.viewReceipt")}
          </Link>
          <Link
            href="/admin/ordenes"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-fit",
            )}
          >
            <ArrowLeftIcon className="size-4 rtl:rotate-180" />
            {t("detail.back")}
          </Link>
        </div>
      </div>

      <StatusAdvanceAction
        orderId={order.id}
        currentStatus={order.status}
        nextStatus={nextStatus}
        canAdvance={canAdvanceStatus}
      />

      <TrackingLinkActions
        orderId={order.id}
        orderNumber={orderNumber}
        trackingTokenVersion={order.trackingTokenVersion}
        isRevoked={order.trackingTokenRevokedAt !== null}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title={t("detail.sections.order")}>
          <DetailRow
            label={t("detail.fields.receivedAt")}
            value={formatDate(order.createdAt)}
          />
          <DetailRow label={t("detail.fields.type")} value={t(`types.${typeKey}`)} />
          <DetailRow
            label={t("detail.fields.status")}
            value={t(`statuses.${statusKey}`)}
          />
          <DetailRow
            label={t("detail.fields.statusUpdatedAt")}
            value={formatDate(order.statusUpdatedAt)}
          />
          <DetailRow
            label={t("detail.fields.purchaseDocument")}
            value={order.purchaseDocument ?? none}
          />
          <DetailRow
            label={t("detail.fields.createdBy")}
            value={order.createdByName}
          />
        </Section>

        <Section title={t("detail.sections.client")}>
          <DetailRow label={t("detail.fields.clientName")} value={order.clientName} />
          <DetailRow
            label={t("detail.fields.clientDocument")}
            value={order.clientDocument}
          />
          <DetailRow
            label={t("detail.fields.clientWhatsapp")}
            value={order.clientWhatsapp}
          />
          <DetailRow
            label={t("detail.fields.clientEmail")}
            value={order.clientEmail ?? none}
          />
        </Section>

        <Section title={t("detail.sections.equipment")}>
          <DetailRow
            label={t("detail.fields.equipmentName")}
            value={order.equipmentName}
          />
          <DetailRow
            label={t("detail.fields.equipmentBrand")}
            value={order.equipmentBrand ?? none}
          />
          <DetailRow
            label={t("detail.fields.equipmentModel")}
            value={order.equipmentModel ?? none}
          />
          <DetailRow
            label={t("detail.fields.equipmentSerial")}
            value={order.equipmentSerial ?? none}
          />
        </Section>

        <Section title={t("detail.sections.reception")}>
          <DetailRow
            label={t("detail.fields.accessories")}
            value={
              <TagList
                values={order.accessories.map((accessory) =>
                  t(accessoryLabelKeys[accessory]),
                )}
                empty={none}
              />
            }
          />
          <DetailRow
            label={t("detail.fields.accessoriesOther")}
            value={order.accessoriesOther ?? none}
          />
          <DetailRow
            label={t("detail.fields.physicalConditions")}
            value={
              <TagList
                values={order.physicalConditions.map((condition) =>
                  t(conditionLabelKeys[condition]),
                )}
                empty={none}
              />
            }
          />
          <DetailRow
            label={t("detail.fields.reportedIssue")}
            value={order.reportedIssue}
          />
          <DetailRow
            label={t("detail.fields.observations")}
            value={order.observations ?? none}
          />
        </Section>
      </div>

      {canDeleteOrder ? (
        <DeleteOrderAction orderId={order.id} orderNumber={orderNumber} />
      ) : null}
    </div>
  );
}
