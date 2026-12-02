import { ArrowLeftIcon, InfoIcon, WhatsappIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

import { WHATSAPP_URL } from "../../portal-constants";

export const metadata: Metadata = {
  title: "No encontramos este seguimiento",
  description:
    "El enlace de seguimiento puede estar incompleto o ya no estar disponible.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function TrackingPage() {
  const t = await getTranslations("portal.tracking");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <span className="flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
        <InfoIcon className="size-6" />
      </span>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-white">
        {t("title")}
      </h1>

      <p className="mt-4 max-w-xl text-base leading-7 text-gray-600 dark:text-gray-300">
        {t("description")}
      </p>

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
        >
          <ArrowLeftIcon className="size-4 rtl:rotate-180" />
          {t("backHome")}
        </Link>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600"
        >
          <WhatsappIcon className="size-5" />
          {t("whatsapp")}
        </a>
      </div>
    </div>
  );
}
