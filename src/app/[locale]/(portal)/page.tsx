import {
  CheckCircleIcon,
  InfoIcon,
  LinkIcon,
  SearchIcon,
  WhatsappIcon,
} from "@/icons";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

import { WHATSAPP_URL } from "./portal-constants";

export const metadata: Metadata = {
  title: "Seguimiento de órdenes",
  description:
    "Escanea el QR de tu comprobante o abre el enlace que te enviamos por WhatsApp.",
};

export default async function PortalHomePage() {
  const t = await getTranslations("portal.home");

  const steps = [
    {
      icon: <SearchIcon className="size-5" />,
      title: t("step1Title"),
      description: t("step1Description"),
    },
    {
      icon: <LinkIcon className="size-5" />,
      title: t("step2Title"),
      description: t("step2Description"),
    },
    {
      icon: <CheckCircleIcon className="size-5" />,
      title: t("step3Title"),
      description: t("step3Description"),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold tracking-wide text-brand-700 uppercase dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
          {t("badge")}
        </span>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
          {t("title")}
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-300">
          {t("description")}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white shadow-theme-sm transition-colors hover:bg-brand-600"
          >
            <WhatsappIcon className="size-5" />
            {t("whatsapp")}
          </a>
        </div>

        <p className="mx-auto mt-5 flex max-w-xl items-start justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <InfoIcon className="mt-0.5 size-4 shrink-0" />
          <span>{t("privateNote")}</span>
        </p>
      </section>

      <section className="mt-14" aria-labelledby="portal-steps-title">
        <h2
          id="portal-steps-title"
          className="text-center text-lg font-semibold text-gray-900 dark:text-white"
        >
          {t("stepsTitle")}
        </h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                  {step.icon}
                </span>
                <span className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-gray-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-xs sm:flex sm:items-center sm:justify-between sm:gap-6 dark:border-gray-800 dark:bg-gray-900">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {t("helpTitle")}
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            {t("helpDescription")}
          </p>
        </div>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex shrink-0 items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 sm:mt-0 dark:text-brand-300 dark:hover:text-brand-200"
        >
          <WhatsappIcon className="size-5" />
          {t("whatsapp")}
        </a>
      </section>
    </div>
  );
}
