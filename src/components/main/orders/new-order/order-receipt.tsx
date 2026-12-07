"use client";

import { useTranslations } from "next-intl";

import CymBrand from "@/components/common/cym-brand";
import { Separator } from "@/components/ui/separator";
import {
  Accessory,
  OrderType,
  PhysicalCondition,
} from "@/generated/prisma/enums";
import type { OrderReceiptData } from "@/lib/orders/new-order-types";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import { formatDate } from "@/utils";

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

interface OrderReceiptProps {
  order: OrderReceiptData;
  trackingUrl: string;
}

interface ReceiptRowProps {
  label: string;
  value: string;
}

function ReceiptRow({ label, value }: ReceiptRowProps) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-gray-200 py-1.5 text-sm last:border-b-0">
      <dt className="font-medium text-gray-600">{label}</dt>
      <dd className="whitespace-pre-wrap text-gray-950">{value}</dd>
    </div>
  );
}

export default function OrderReceipt({
  order,
  trackingUrl,
}: OrderReceiptProps) {
  const t = useTranslations("orders");
  const noData = t("receipt.empty");
  const typeLabel =
    order.type === OrderType.GARANTIA_RMA
      ? t("types.guarantee")
      : t("types.service");
  const accessories = order.accessories.map((value) =>
    t(accessoryLabelKeys[value]),
  );
  const conditions = order.physicalConditions.map((value) =>
    t(conditionLabelKeys[value]),
  );

  if (order.accessoriesOther) {
    accessories.push(order.accessoriesOther);
  }

  return (
    <article className="print-receipt mx-auto w-full max-w-3xl bg-white p-6 text-gray-950 sm:p-10">
      <header className="flex flex-col gap-4 border-b-2 border-gray-900 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <CymBrand size="lg" nameClassName="text-gray-950" />
        <div className="text-sm sm:text-end">
          <p className="font-semibold">CYM Computadoras e Ingeniería SAC</p>
          <p>{t("receipt.address")}</p>
          <p>
            {t("receipt.contact")}: {t("receipt.whatsappValue")}
          </p>
        </div>
      </header>

      <div className="mt-5 flex flex-col gap-2 border-b border-gray-300 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
            {t("receipt.title")}
          </p>
          <p className="text-2xl font-bold">
            {t("receipt.orderNumber")} {formatCorrelativo(order.correlativo)}
          </p>
        </div>
        <div className="text-sm sm:text-end">
          <p>
            <span className="font-medium">{t("receipt.receivedAt")}:</span>{" "}
            {formatDate(order.createdAt)}
          </p>
          <p>
            <span className="font-medium">{t("receipt.type")}:</span>{" "}
            {typeLabel}
          </p>
        </div>
      </div>

      <dl className="mt-6">
        <ReceiptRow label={t("receipt.client")} value={order.clientName} />
        <ReceiptRow
          label={t("receipt.document")}
          value={order.clientDocument}
        />
        <ReceiptRow
          label={t("receipt.whatsapp")}
          value={order.clientWhatsapp}
        />
        <ReceiptRow
          label={t("receipt.email")}
          value={order.clientEmail ?? noData}
        />
        {order.purchaseDocument && (
          <ReceiptRow
            label={t("new.fields.purchaseDocument")}
            value={order.purchaseDocument}
          />
        )}
        <ReceiptRow label={t("receipt.equipment")} value={order.equipmentName} />
        <ReceiptRow
          label={t("receipt.brand")}
          value={order.equipmentBrand ?? noData}
        />
        <ReceiptRow
          label={t("receipt.model")}
          value={order.equipmentModel ?? noData}
        />
        <ReceiptRow
          label={t("receipt.serial")}
          value={order.equipmentSerial ?? noData}
        />
        <ReceiptRow
          label={t("receipt.accessories")}
          value={accessories.length ? accessories.join(", ") : noData}
        />
        <ReceiptRow
          label={t("receipt.physicalConditions")}
          value={conditions.length ? conditions.join(", ") : noData}
        />
        <ReceiptRow
          label={t("receipt.reportedIssue")}
          value={order.reportedIssue}
        />
        <ReceiptRow
          label={t("receipt.observations")}
          value={order.observations ?? noData}
        />
      </dl>

      <section className="mt-6 border border-gray-300 p-4">
        <h3 className="text-sm font-semibold">{t("receipt.conditionsTitle")}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-700">
          {t("receipt.conditionsPending")}
        </p>
      </section>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="border border-gray-300 p-4">
          <h3 className="text-sm font-semibold">{t("receipt.tracking")}</h3>
          <p className="mt-1 text-xs text-gray-600">{t("receipt.scan")}</p>
          <div className="mt-3 flex min-h-32 items-center justify-center border border-dashed border-gray-400 p-3 text-center text-sm text-gray-600">
            {t("receipt.noQr")}
          </div>
          <p className="mt-3 break-all text-xs text-gray-700">{trackingUrl}</p>
        </section>

        <section className="flex flex-col justify-end border border-gray-300 p-4">
          <div className="space-y-6">
            <div className="border-t border-gray-500 pt-2 text-sm">
              {t("receipt.signature")}
            </div>
            <div className="border-t border-gray-500 pt-2 text-sm">
              {t("receipt.dni")}
            </div>
          </div>
        </section>
      </div>

      <Separator className="mt-6 bg-gray-300" />
      <p className="mt-3 text-center text-xs text-gray-500">
        {t("receipt.printHint")}
      </p>
    </article>
  );
}
