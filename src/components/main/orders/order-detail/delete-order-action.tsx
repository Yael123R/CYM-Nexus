"use client";

import { useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import {
  deleteOrderAction,
  type DeleteOrderActionResult,
} from "@/app/[locale]/(admin)/admin/ordenes/[id]/actions";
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
import { TrashBinIcon } from "@/icons";

interface DeleteOrderActionProps {
  orderId: string;
  orderNumber: string;
}

type DeleteErrorCode = Extract<
  DeleteOrderActionResult,
  { ok: false }
>["code"];

export default function DeleteOrderAction({
  orderId,
  orderNumber,
}: DeleteOrderActionProps) {
  const t = useTranslations("orders");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef(false);

  const errorMessage = (code: DeleteErrorCode): string => {
    switch (code) {
      case "unauthorized":
        return t("delete.errors.unauthorized");
      case "notFound":
        return t("delete.errors.notFound");
      default:
        return t("delete.errors.generic");
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && pendingRef.current) {
      return;
    }

    if (!nextOpen) {
      setError(null);
    }

    setOpen(nextOpen);
  };

  const handleDelete = async () => {
    if (pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setPending(true);
    setError(null);

    try {
      const result = await deleteOrderAction(orderId);

      if (!result.ok) {
        setError(errorMessage(result.code));
        return;
      }

      setOpen(false);
      router.push("/admin/ordenes");
      router.refresh();
    } catch {
      setError(t("delete.errors.generic"));
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <>
      <section className="rounded-2xl border border-red-200 bg-red-50/60 p-4 sm:p-6 dark:border-red-500/30 dark:bg-red-500/10">
        <h3 className="text-base font-medium text-red-700 dark:text-red-300">
          {t("delete.sectionTitle")}
        </h3>
        <p className="mt-1 text-sm text-red-600/80 dark:text-red-200/70">
          {t("delete.sectionDescription")}
        </p>
        <Button
          type="button"
          variant="destructive"
          className="mt-4 w-fit"
          onClick={() => handleOpenChange(true)}
        >
          <TrashBinIcon />
          {t("delete.open")}
        </Button>
      </section>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("delete.title")}</DialogTitle>
            <DialogDescription>
              {t("delete.description", { orderNumber })}
            </DialogDescription>
          </DialogHeader>

          <Alert variant="destructive">
            <AlertDescription>{t("delete.warning")}</AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className="mx-0 mb-0 gap-3 p-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={pending}
            >
              {t("delete.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={pending}
            >
              {pending ? <Spinner /> : <TrashBinIcon />}
              {pending ? t("delete.deleting") : t("delete.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
