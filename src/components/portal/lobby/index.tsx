import GridShape from "@/components/common/grid-shape";
import { buttonVariants } from "@/components/ui/button";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  CameraIcon,
  CheckCircleIcon,
  CheckIcon,
  LinkIcon,
  LockIcon,
  WhatsappIcon,
} from "@/icons";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { getTranslations } from "next-intl/server";

import AccessCard from "./access-card";
import Hero from "./hero";
import TrackingSteps from "./tracking-steps";

interface PortalLobbyProps {
  whatsappUrl: string;
}

export default async function PortalLobby({ whatsappUrl }: PortalLobbyProps) {
  const t = await getTranslations("portal.lobby");

  return (
    <div className="bg-cym-slate dark:bg-gray-950">
      <Hero
        badge={t("badge")}
        title={t("title")}
        description={t("description")}
        note={t("privateNote")}
        previewEyebrow={t("preview.eyebrow")}
        previewBadge={t("preview.badge")}
        previewTitle={t("preview.title")}
        previewDescription={t("preview.description")}
        previewCaption={t("preview.caption")}
        previewSteps={[
          { label: t("preview.steps.received"), state: "done" },
          { label: t("preview.steps.diagnosis"), state: "current" },
          { label: t("preview.steps.ready"), state: "pending" },
        ]}
        decoration={<GridShape />}
      >
        <Link
          href="/admin"
          className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
        >
          {t("staffCta")}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>

        <a
          href="#como-seguir"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-white/20 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
        >
          {t("clientCta")}
          <ArrowDownIcon aria-hidden="true" className="size-4" />
        </a>
      </Hero>

      <section
        aria-labelledby="portal-access-title"
        className="relative z-1 mx-auto -mt-7 w-full max-w-6xl px-4 sm:-mt-10 sm:px-6"
      >
        <div className="sr-only">
          <h2 id="portal-access-title">{t("access.title")}</h2>
          <p>{t("access.eyebrow")}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <AccessCard
            title={t("access.client.title")}
            description={t("access.client.description")}
            icon={<LinkIcon className="size-6" />}
          >
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-300">
              {[t("access.client.bullet1"), t("access.client.bullet2")].map(
                (item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckIcon
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-brand-500"
                    />
                    <span>{item}</span>
                  </li>
                ),
              )}
            </ul>

            <a
              href="#como-seguir"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              {t("access.client.action")}
              <ArrowDownIcon aria-hidden="true" className="size-4" />
            </a>
          </AccessCard>

          <AccessCard
            title={t("access.staff.title")}
            description={t("access.staff.description")}
            icon={<LockIcon className="size-6" />}
            tone="dark"
          >
            <Link
              href="/admin"
              className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-fit")}
            >
              {t("access.staff.action")}
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
            <p className="mt-3 text-xs text-gray-400">
              {t("access.staff.helper")}
            </p>
          </AccessCard>
        </div>
      </section>

      <TrackingSteps
        id="como-seguir"
        eyebrow={t("steps.eyebrow")}
        title={t("steps.title")}
        description={t("steps.description")}
        steps={[
          {
            number: "01",
            title: t("steps.step1Title"),
            description: t("steps.step1Description"),
            icon: <CameraIcon className="size-5" />,
          },
          {
            number: "02",
            title: t("steps.step2Title"),
            description: t("steps.step2Description"),
            icon: <LinkIcon className="size-5" />,
          },
          {
            number: "03",
            title: t("steps.step3Title"),
            description: t("steps.step3Description"),
            icon: <CheckCircleIcon className="size-5" />,
          },
        ]}
      />

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="flex flex-col gap-6 rounded-3xl bg-cym-navy p-6 shadow-theme-lg sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-brand-300">
              <WhatsappIcon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-white">
                {t("help.title")}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-300">
                {t("help.description")}
              </p>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-white px-5 text-sm font-medium text-cym-navy transition-colors hover:bg-gray-100"
          >
            <WhatsappIcon aria-hidden="true" className="size-5" />
            {t("help.action")}
          </a>
        </div>
      </section>
    </div>
  );
}
