import { ClockIcon, MapIcon, WhatsappIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

import { WHATSAPP_URL } from "./portal-constants";

export const metadata: Metadata = {
  title: {
    default: "Seguimiento de órdenes | CYM",
    template: "%s | CYM",
  },
  description:
    "Sigue el avance de tu servicio técnico en CYM Computadoras e Ingeniería.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("portal");
  const year = new Date().getFullYear();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-800 dark:bg-gray-950 dark:text-gray-100">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white shadow-theme-sm">
              CYM
            </span>
            <span className="hidden text-sm font-semibold sm:block">
              {t("brandName")}
            </span>
          </Link>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
          >
            <WhatsappIcon className="size-5" />
            <span>{t("footer.whatsapp")}</span>
          </a>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
              {t("brandName")}
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              © {year} {t("footer.copyright")}
            </p>
          </div>

          <div className="flex items-start gap-3">
            <MapIcon className="mt-0.5 size-5 shrink-0 text-brand-500" />
            <div>
              <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                {t("footer.addressLabel")}
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                {t("footer.address")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ClockIcon className="mt-0.5 size-5 shrink-0 text-brand-500" />
            <div>
              <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                {t("footer.hoursLabel")}
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                {t("footer.hours")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <WhatsappIcon className="mt-0.5 size-5 shrink-0 text-brand-500" />
            <div>
              <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                {t("footer.whatsappLabel")}
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-sm text-gray-600 transition-colors hover:text-brand-500 dark:text-gray-300 dark:hover:text-brand-400"
              >
                {t("footer.whatsapp")}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
