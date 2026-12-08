import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import ContactCard from "@/components/portal/tracking/contact-card";
import EquipmentSummary from "@/components/portal/tracking/equipment-summary";
import NextStepCard from "@/components/portal/tracking/next-step-card";
import PublicOrderHeader from "@/components/portal/tracking/public-order-header";
import TrackingStepper from "@/components/portal/tracking/tracking-stepper";
import { ArrowLeftIcon, InfoIcon, WhatsappIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { getPublicOrderByToken } from "@/lib/orders/public-order";
import {
  buildPublicTrackingView,
  getPublicTrackingStatusKey,
  getPublicTrackingStatusTone,
  getPublicTrackingTypeKey,
} from "@/lib/orders/public-tracking";
import {
  buildPublicTrackingSteps,
  getPublicTrackingNextStepKey,
} from "@/lib/orders/public-tracking-steps";
import { formatCorrelativo } from "@/lib/orders/order-correlativo";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/utils";

import { WHATSAPP_URL } from "../../portal-constants";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Seguimiento de orden",
  description:
    "Consulta el avance de tu orden en CYM Computadoras e Ingeniería.",
  robots: {
    index: false,
    follow: false,
  },
};

interface TrackingPageProps {
  params: Promise<{
    locale: string;
    token: string;
  }>;
}

export default async function TrackingPage({ params }: TrackingPageProps) {
  const { locale, token } = await params;
  const order = await getPublicOrderByToken(prisma, token);
  const view = buildPublicTrackingView(order);
  const t = await getTranslations({ locale, namespace: "portal.tracking" });
  const portal = await getTranslations({ locale, namespace: "portal" });

  if (!view) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
        <span className="flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <InfoIcon aria-hidden="true" className="size-6" />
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
            <ArrowLeftIcon
              aria-hidden="true"
              className="size-4 rtl:rotate-180"
            />
            {t("backHome")}
          </Link>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600"
          >
            <WhatsappIcon aria-hidden="true" className="size-5" />
            {t("whatsapp")}
          </a>
        </div>
      </div>
    );
  }

  const orderNumber = formatCorrelativo(view.orderNumber);
  const typeKey = getPublicTrackingTypeKey(view.type);
  const statusKey = getPublicTrackingStatusKey(view.status);
  const equipmentLabel = [
    view.equipmentName,
    view.equipmentBrand,
    view.equipmentModel,
  ]
    .filter(Boolean)
    .join(" · ");
  const progress = buildPublicTrackingSteps(view.type, view.status);
  const nextStepKey = getPublicTrackingNextStepKey(view.type, view.status);
  const stepperSteps = progress.steps.map((step) => ({
    ...step,
    label: t(`stepper.steps.${step.key}`),
  }));
  const stateLabels = {
    completed: t("stepper.states.completed"),
    current: t("stepper.states.current"),
    pending: t("stepper.states.pending"),
    attention: t("stepper.states.attention"),
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <PublicOrderHeader
        heading={t("heading")}
        orderNumber={t("orderNumber", { number: orderNumber })}
        typeLabel={t(`types.${typeKey}`)}
        equipmentLabel={equipmentLabel}
        receivedAtLabel={formatDate(view.receivedAt)}
        statusUpdatedAtLabel={formatDate(view.statusUpdatedAt)}
        statusLabel={t(`statuses.${statusKey}`)}
        status={getPublicTrackingStatusTone(view.status)}
        equipmentFieldLabel={t("fields.equipment")}
        typeFieldLabel={t("fields.type")}
        receivedAtFieldLabel={t("fields.receivedAt")}
        statusUpdatedAtFieldLabel={t("fields.statusUpdatedAt")}
      />

      <div className="mt-6">
        <TrackingStepper
          title={t("stepper.title")}
          ariaLabel={t("stepper.ariaLabel")}
          steps={stepperSteps}
          stateLabels={stateLabels}
          attention={progress.attention}
          attentionTitle={t("stepper.attentionTitle")}
          attentionDescription={t("stepper.attentionDescription")}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <EquipmentSummary
          title={t("equipmentTitle")}
          equipmentLabel={t("fields.equipment")}
          brandLabel={t("fields.brand")}
          modelLabel={t("fields.model")}
          issueLabel={t("issueLabel")}
          equipmentName={view.equipmentName}
          equipmentBrand={view.equipmentBrand}
          equipmentModel={view.equipmentModel}
          reportedIssue={view.reportedIssue}
          emptyLabel={t("empty")}
        />

        <div className="space-y-6">
          <NextStepCard
            title={t("nextStep.title")}
            description={t(`nextStep.${nextStepKey}`)}
          />

          <ContactCard
            title={t("contactTitle")}
            description={t("contactDescription")}
            whatsappLabel={portal("footer.whatsappLabel")}
            whatsappActionLabel={t("contactAction")}
            whatsappUrl={WHATSAPP_URL}
            addressLabel={portal("footer.addressLabel")}
            address={portal("footer.address")}
            hoursLabel={portal("footer.hoursLabel")}
            hours={portal("footer.hours")}
            phone={portal("footer.whatsapp")}
          />
        </div>
      </div>

      <p className="mt-6 flex items-start justify-center gap-2 text-center text-xs text-gray-500 dark:text-gray-400">
        <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{t("privacyNote")}</span>
      </p>
    </div>
  );
}
