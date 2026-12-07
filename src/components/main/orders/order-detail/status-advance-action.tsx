"use client";

import { useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import {
  advanceOrderStatusAction,
  type AdvanceOrderStatusErrorCode,
} from "@/app/[locale]/(admin)/admin/ordenes/[id]/status-actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { StatusBadge } from "@/components/ui/status-badge";
import type { OrderStatus } from "@/generated/prisma/enums";
import { ArrowRightIcon } from "@/icons";
import {
  getOrderStatusKey,
  getOrderStatusTone,
  isTerminalOrderStatus,
} from "@/lib/orders/order-status";

interface StatusAdvanceActionProps {
  orderId: string;
  currentStatus: OrderStatus;
  nextStatus: OrderStatus | null;
  canAdvance: boolean;
}

type Feedback =
  | { variant: "success"; message: string }
  | { variant: "destructive"; message: string };

export default function StatusAdvanceAction({
  orderId,
  currentStatus,
  nextStatus,
  canAdvance,
}: StatusAdvanceActionProps) {
  const t = useTranslations("orders");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const pendingRef = useRef(false);

  const currentStatusKey = getOrderStatusKey(currentStatus);
  const nextStatusKey = nextStatus ? getOrderStatusKey(nextStatus) : null;
  const terminal = isTerminalOrderStatus(currentStatus);

  const errorMessage = (code: AdvanceOrderStatusErrorCode): string => {
    switch (code) {
      case "unauthorized":
        return t("statusAdvance.errors.unauthorized");
      case "notFound":
        return t("statusAdvance.errors.notFound");
      case "conflict":
        return t("statusAdvance.errors.conflict");
      case "terminal":
        return t("statusAdvance.errors.terminal");
      case "invalidStatus":
        return t("statusAdvance.errors.invalidStatus");
      default:
        return t("statusAdvance.errors.generic");
    }
  };

  const handleAdvance = async () => {
    if (pendingRef.current || !nextStatus) {
      return;
    }

    pendingRef.current = true;
    setPending(true);
    setFeedback(null);

    try {
      const result = await advanceOrderStatusAction(orderId, currentStatus);

      if (!result.ok) {
        setFeedback({
          variant: "destructive",
          message: errorMessage(result.code),
        });
        return;
      }

      setFeedback({
        variant: "success",
        message: t("statusAdvance.success", {
          status: t(`statuses.${getOrderStatusKey(result.status)}`),
        }),
      });
      router.refresh();
    } catch {
      setFeedback({
        variant: "destructive",
        message: t("statusAdvance.errors.generic"),
      });
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
            {t("statusAdvance.title")}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t("statusAdvance.description")}
          </p>
        </div>
        <StatusBadge
          status={getOrderStatusTone(currentStatus)}
          label={t(`statuses.${currentStatusKey}`)}
        />
      </div>

      <Alert className="mt-4" variant="warning">
        <AlertTitle>{t("statusAdvance.provisionalTitle")}</AlertTitle>
        <AlertDescription>
          {t("statusAdvance.provisionalDescription")}
        </AlertDescription>
      </Alert>

      {feedback ? (
        <Alert className="mt-4" variant={feedback.variant}>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {terminal ? (
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {t("statusAdvance.terminal")}
          </p>
        ) : canAdvance && nextStatus && nextStatusKey ? (
          <>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {t("statusAdvance.next", {
                status: t(`statuses.${nextStatusKey}`),
              })}
            </p>
            <Button type="button" onClick={handleAdvance} disabled={pending}>
              {pending ? <Spinner /> : <ArrowRightIcon />}
              {pending
                ? t("statusAdvance.processing")
                : t("statusAdvance.button", {
                    status: t(`statuses.${nextStatusKey}`),
                  })}
            </Button>
          </>
        ) : null}
      </div>
    </section>
  );
}
