"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import QRCode from "qrcode";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircleIcon, CopyIcon } from "@/icons";

interface TrackingLinkResultProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trackingUrl: string;
}

export default function TrackingLinkResult({
  open,
  onOpenChange,
  trackingUrl,
}: TrackingLinkResultProps) {
  const t = useTranslations("orders");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    QRCode.toDataURL(trackingUrl, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 220,
      color: {
        dark: "#0F172A",
        light: "#FFFFFF",
      },
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setQrDataUrl(dataUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, trackingUrl]);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(trackingUrl);
        setCopyState("copied");
        return;
      }
    } catch {
      // Si Clipboard API está bloqueada, intentamos el método alternativo.
    }

    const textArea = document.createElement("textarea");
    textArea.value = trackingUrl;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    textArea.style.pointerEvents = "none";

    document.body.appendChild(textArea);
    textArea.select();
    textArea.setSelectionRange(0, textArea.value.length);

    try {
      const copied = document.execCommand("copy");
      setCopyState(copied ? "copied" : "error");
    } catch {
      setCopyState("error");
    } finally {
      document.body.removeChild(textArea);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQrDataUrl(null);
      setQrError(false);
      setCopyState("idle");
    }

    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("tracking.resultTitle")}</DialogTitle>
          <DialogDescription>
            {t("tracking.resultDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4">
          <div className="flex min-h-56 w-full items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            {qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt={t("tracking.resultTitle")}
                width={220}
                height={220}
                unoptimized
                className="size-52"
              />
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {qrError ? t("tracking.qrError") : t("tracking.qrLoading")}
              </p>
            )}
          </div>

          <a
            href={trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-[10px] border border-gray-200 bg-gray-50 px-3 py-2 text-sm break-all text-blue-600 underline decoration-blue-300 underline-offset-2 hover:text-blue-700 dark:border-gray-800 dark:bg-white/5 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {trackingUrl}
          </a>
        </div>

        <Alert>
          <AlertDescription>{t("tracking.resultSecurity")}</AlertDescription>
        </Alert>

        {copyState === "error" && (
          <Alert variant="destructive">
            <AlertDescription>{t("tracking.copyError")}</AlertDescription>
          </Alert>
        )}

        <DialogFooter className="mx-0 mb-0 gap-3 p-0 pt-2">
          <Button type="button" onClick={handleCopy}>
            {copyState === "copied" ? <CheckCircleIcon /> : <CopyIcon />}
            {copyState === "copied" ? t("tracking.copied") : t("tracking.copy")}
          </Button>
          <DialogClose
            render={
              <Button type="button" variant="outline">
                {t("tracking.close")}
              </Button>
            }
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
