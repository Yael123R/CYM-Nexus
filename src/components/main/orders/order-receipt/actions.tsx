"use client";

import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ArrowLeftIcon, PrinterIcon } from "@/icons";
import { cn } from "@/utils";

interface OrderReceiptActionsProps {
  orderId: string;
}

export default function OrderReceiptActions({
  orderId,
}: OrderReceiptActionsProps) {
  const t = useTranslations("orders");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href={`/admin/ordenes/${orderId}`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        <ArrowLeftIcon className="size-4 rtl:rotate-180" />
        {t("receipt.backToOrder")}
      </Link>

      <button
        type="button"
        onClick={() => window.print()}
        className={cn(buttonVariants({ size: "sm" }))}
      >
        <PrinterIcon className="size-4" />
        {t("receipt.print")}
      </button>
    </div>
  );
}
