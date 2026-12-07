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

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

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
  trackingUrl: string | null;
}

interface ReceiptRowProps {
  label: string;
  value: string;
}

interface QrState {
  url: string;
  dataUrl: string | null;
  error: boolean;
}

function ReceiptRow({ label, value }: ReceiptRowProps) {
  return (
    <div className="grid break-inside-avoid grid-cols-[6.5rem_1fr] gap-2 border-b border-gray-200 py-1.5 text-xs last:border-b-0">
      <dt className="font-semibold text-[#0F172A]">{label}</dt>
      <dd className="whitespace-pre-wrap text-gray-950">{value}</dd>
    </div>
  );
}

export default function OrderReceipt({
  order,
  trackingUrl,
}: OrderReceiptProps) {
  const t = useTranslations("orders");
  const [qr, setQr] = useState<QrState | null>(null);

  useEffect(() => {
    if (!trackingUrl) {
      return;
    }

    let cancelled = false;

    QRCode.toDataURL(trackingUrl, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 180,
      color: {
        dark: "#0F172A",
        light: "#FFFFFF",
      },
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setQr({ url: trackingUrl, dataUrl, error: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQr({ url: trackingUrl, dataUrl: null, error: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [trackingUrl]);

  const qrDataUrl = qr?.url === trackingUrl ? qr.dataUrl : null;
  const qrError = qr?.url === trackingUrl ? qr.error : false;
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
    <article className="print-receipt mx-auto w-full max-w-3xl bg-white p-3 text-gray-950">
      <header className="flex flex-col gap-2 border-b-4 border-[#E31E24] bg-[#0F172A] p-5 text-white sm:flex-row sm:items-start sm:justify-between">
        <CymBrand size="lg" nameClassName="text-white" />
        <div className="text-sm sm:text-end">
          <p className="font-semibold text-white">
            CYM Computadoras e Ingeniería SAC
          </p>
          <p>{t("receipt.address")}</p>
          <p>
            {t("receipt.contact")}: {t("receipt.whatsappValue")}
          </p>
        </div>
      </header>

      <div className="mt-3 flex flex-col gap-2 border-b border-gray-300 pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#E31E24] uppercase">
            {t("receipt.title")}
          </p>
          <p className="text-2xl font-bold text-[#0F172A]">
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

      <dl className="mt-3 grid grid-cols-2 gap-x-5">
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
        <ReceiptRow
          label={t("receipt.equipment")}
          value={order.equipmentName}
        />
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

      <section className="mt-4 border border-gray-300 p-4">
        <h3 className="border-b border-[#E31E24] pb-1 text-sm font-bold text-[#E31E24]">
          {t("receipt.conditionsTitle")}
        </h3>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-5 text-gray-700">
          <li>
            <strong>Respaldo de información:</strong> CYM Computadoras no se
            responsabiliza por la pérdida de datos, software o archivos
            almacenados; el cliente declara haber realizado su copia de
            seguridad antes del ingreso.
          </li>
          <li>
            <strong>Diagnóstico y aprobación:</strong> Todo presupuesto o
            resolución de garantía será notificado al WhatsApp registrado para
            su aprobación antes de proceder con la reparación.
          </li>
          <li>
            <strong>Garantía (RMA):</strong> Sujeta a evaluación técnica.
            Equipos con daños físicos, humedad, manipulación externa o fallas de
            software no aplican a cobertura de garantía.
          </li>
          <li>
            <strong>Plazo de recojo:</strong> Pasados 30 días calendario desde
            el aviso de entrega sin ser recogido, se cobrará almacenaje; pasados
            90 días, la empresa no asume responsabilidad por el bien.
          </li>
        </ol>
      </section>

      <div className="mt-4 grid break-inside-avoid-page gap-6 sm:grid-cols-2">
        <section className="receipt-tracking border border-gray-300 p-4">
          <h3 className="text-sm font-bold text-[#E31E24]">
            {t("receipt.tracking")}
          </h3>
          {trackingUrl ? (
            <>
              <p className="mt-1 text-xs text-gray-600">{t("receipt.scan")}</p>
              <div className="receipt-qr mt-3 flex min-h-44 items-center justify-center border border-dashed border-gray-400 p-3 text-center text-sm text-gray-600">
                {qrDataUrl ? (
                  <Image
                    src={qrDataUrl}
                    alt={t("receipt.scan")}
                    width={180}
                    height={180}
                    unoptimized
                    className="receipt-qr-image h-40 w-40"
                  />
                ) : (
                  <p>{qrError ? t("receipt.noQr") : t("receipt.qrLoading")}</p>
                )}
              </div>
              <p className="mt-3 text-xs break-all text-gray-700">
                {trackingUrl}
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs leading-5 text-gray-600">
              {t("receipt.noTracking")}
            </p>
          )}
        </section>

        <section className="flex flex-col justify-end border border-gray-300 p-4">
          <div className="space-y-8">
            <div className="border-t border-gray-500 pt-2 text-sm">
              {t("receipt.signature")}
            </div>
            <div className="border-t border-gray-500 pt-2 text-sm">
              {t("receipt.dni")}
            </div>
          </div>
        </section>
      </div>

      <Separator className="mt-3 bg-gray-300" />
      <p className="mt-3 text-center text-xs text-gray-500">
        {t("receipt.printHint")}
      </p>
    </article>
  );
}
