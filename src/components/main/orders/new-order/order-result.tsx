"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircleIcon, CopyIcon, PrinterIcon } from "@/icons";
import type { OrderReceiptData } from "@/lib/orders/new-order-types";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";

import OrderReceipt from "./order-receipt";

interface OrderResultProps {
  order: OrderReceiptData;
  trackingUrl: string;
  onReset: () => void;
}

export default function OrderResult({
  order,
  trackingUrl,
  onReset,
}: OrderResultProps) {
  const t = useTranslations("orders");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Card>
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                <CheckCircleIcon className="size-6" />
              </span>
              <div>
                <CardTitle>{t("result.title")}</CardTitle>
                <CardDescription>{t("result.description")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {t("result.orderNumber")}
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCorrelativo(order.correlativo)}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {t("result.trackingLink")}
              </p>
              <p className="mt-1 break-all rounded-[10px] border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 dark:border-gray-800 dark:bg-white/5 dark:text-gray-200">
                {trackingUrl}
              </p>
            </div>

            <Alert>
              <AlertDescription>{t("result.securityNotice")}</AlertDescription>
            </Alert>

            {copyState === "error" && (
              <Alert variant="destructive">
                <AlertDescription>{t("result.copyError")}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button type="button" onClick={handleCopy}>
                {copyState === "copied" ? (
                  <CheckCircleIcon />
                ) : (
                  <CopyIcon />
                )}
                {copyState === "copied"
                  ? t("result.copied")
                  : t("result.copy")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => window.print()}
              >
                <PrinterIcon />
                {t("result.print")}
              </Button>
              <Button type="button" variant="ghost" onClick={onReset}>
                {t("result.newOrder")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <OrderReceipt order={order} trackingUrl={trackingUrl} />
    </div>
  );
}
