"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { CheckCircleIcon, CopyIcon, LinkIcon, RegenerateIcon } from "@/icons";
import {
  getTrackingLinkAction,
  regenerateTrackingTokenAction,
  revokeTrackingTokenAction,
  type TrackingActionErrorCode,
} from "@/app/[locale]/(admin)/admin/ordenes/[id]/actions";
import { copyTextToClipboard } from "@/utils";

import TrackingLinkResult from "./tracking-link-result";

type TrackingAction = "revoke" | "regenerate";

interface TrackingLinkActionsProps {
  orderId: string;
  orderNumber: string;
  trackingTokenVersion: number;
  isRevoked: boolean;
}

interface Feedback {
  variant: "success" | "warning" | "destructive";
  message: string;
}

export default function TrackingLinkActions({
  orderId,
  orderNumber,
  trackingTokenVersion,
  isRevoked,
}: TrackingLinkActionsProps) {
  const t = useTranslations("orders");
  const [version, setVersion] = useState(trackingTokenVersion);
  const [revoked, setRevoked] = useState(isRevoked);
  const [confirmAction, setConfirmAction] = useState<TrackingAction | null>(
    null,
  );
  const [pendingAction, setPendingAction] = useState<TrackingAction | null>(
    null,
  );
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [copyPending, setCopyPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [trackingUrl, setTrackingUrl] = useState("");
  const pendingRef = useRef(false);

  const errorMessage = (code: TrackingActionErrorCode): string => {
    switch (code) {
      case "unauthorized":
        return t("tracking.errors.unauthorized");
      case "notFound":
        return t("tracking.errors.notFound");
      case "config":
        return t("tracking.errors.config");
      case "generic":
        return t("tracking.errors.generic");
      default:
        return t("tracking.errors.conflict");
    }
  };

  const handleCopy = async () => {
    if (copyPending || revoked) {
      return;
    }

    setCopyPending(true);
    setCopied(false);
    setFeedback(null);

    try {
      const result = await getTrackingLinkAction(orderId);

      if (!result.ok) {
        setFeedback({
          variant: "destructive",
          message: errorMessage(result.code),
        });
        return;
      }

      const wasCopied = await copyTextToClipboard(result.trackingUrl);

      if (!wasCopied) {
        setFeedback({
          variant: "destructive",
          message: t("tracking.copyError"),
        });
        return;
      }

      setCopied(true);
      setFeedback({
        variant: "success",
        message: t("tracking.copied"),
      });
    } catch {
      setFeedback({
        variant: "destructive",
        message: t("tracking.errors.generic"),
      });
    } finally {
      setCopyPending(false);
    }
  };

  const openConfirm = (action: TrackingAction) => {
    setConfirmError(null);
    setFeedback(null);
    setCopied(false);
    setConfirmAction(action);
  };

  const closeConfirm = () => {
    if (pendingRef.current) {
      return;
    }

    setConfirmAction(null);
    setConfirmError(null);
  };

  const handleConfirm = async () => {
    if (!confirmAction || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    const action = confirmAction;
    setPendingAction(action);
    setConfirmError(null);

    try {
      if (action === "revoke") {
        const result = await revokeTrackingTokenAction(orderId);

        if (!result.ok) {
          setConfirmError(errorMessage(result.code));
          return;
        }

        setRevoked(true);
        setCopied(false);
        setConfirmAction(null);
        setFeedback({
          variant: result.revoked ? "success" : "warning",
          message: result.revoked
            ? t("tracking.revokeSuccess")
            : t("tracking.alreadyRevoked"),
        });
        return;
      }

      const result = await regenerateTrackingTokenAction(orderId, version);

      if (!result.ok) {
        setConfirmError(errorMessage(result.code));
        return;
      }

      setVersion(result.trackingTokenVersion);
      setRevoked(false);
      setTrackingUrl(result.trackingUrl);
      setConfirmAction(null);
      setResultOpen(true);
      setFeedback({
        variant: "success",
        message: t("tracking.regenerateSuccess"),
      });
    } catch {
      setConfirmError(t("tracking.errors.generic"));
    } finally {
      pendingRef.current = false;
      setPendingAction(null);
    }
  };

  const isProcessing = pendingAction !== null;
  const isRegenerating = confirmAction === "regenerate";

  return (
    <>
      <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
              {t("tracking.title")}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t("tracking.description")}
            </p>
          </div>
          <span
            className={
              revoked
                ? "inline-flex w-fit rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                : "inline-flex w-fit rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-300"
            }
          >
            {revoked ? t("tracking.statusRevoked") : t("tracking.statusActive")}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={handleCopy}
            disabled={isProcessing || copyPending || revoked}
            title={revoked ? t("tracking.copyUnavailable") : undefined}
          >
            {copyPending ? (
              <Spinner />
            ) : copied ? (
              <CheckCircleIcon />
            ) : (
              <CopyIcon />
            )}
            {copied ? t("tracking.copied") : t("tracking.copy")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => openConfirm("regenerate")}
            disabled={isProcessing || copyPending}
          >
            <RegenerateIcon />
            {t("tracking.regenerate")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => openConfirm("revoke")}
            disabled={isProcessing || copyPending || revoked}
          >
            <LinkIcon />
            {t("tracking.revoke")}
          </Button>
        </div>

        {revoked && (
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            {t("tracking.copyUnavailable")}
          </p>
        )}

        {feedback && (
          <Alert className="mt-4" variant={feedback.variant}>
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}
      </section>

      <Dialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeConfirm();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isRegenerating
                ? t("tracking.regenerateTitle")
                : t("tracking.revokeTitle")}
            </DialogTitle>
            <DialogDescription>
              {isRegenerating
                ? t("tracking.regenerateDescription", {
                    orderNumber,
                  })
                : t("tracking.revokeDescription", { orderNumber })}
            </DialogDescription>
          </DialogHeader>

          {confirmError && (
            <Alert variant="destructive">
              <AlertDescription>{confirmError}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className="mx-0 mb-0 gap-3 p-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeConfirm}
              disabled={isProcessing}
            >
              {t("tracking.cancel")}
            </Button>
            <Button
              type="button"
              variant={isRegenerating ? "default" : "destructive"}
              onClick={handleConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? <Spinner /> : null}
              {isProcessing
                ? t("tracking.processing")
                : isRegenerating
                  ? t("tracking.confirmRegenerate")
                  : t("tracking.confirmRevoke")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TrackingLinkResult
        key={trackingUrl}
        open={resultOpen}
        onOpenChange={setResultOpen}
        trackingUrl={trackingUrl}
      />
    </>
  );
}
