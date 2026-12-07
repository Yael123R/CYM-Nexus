import { BoxIcon } from "@/icons";

interface EquipmentSummaryProps {
  title: string;
  equipmentLabel: string;
  brandLabel: string;
  modelLabel: string;
  issueLabel: string;
  equipmentName: string;
  equipmentBrand: string | null;
  equipmentModel: string | null;
  reportedIssue: string;
  emptyLabel: string;
}

export default function EquipmentSummary({
  title,
  equipmentLabel,
  brandLabel,
  modelLabel,
  issueLabel,
  equipmentName,
  equipmentBrand,
  equipmentModel,
  reportedIssue,
  emptyLabel,
}: EquipmentSummaryProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <BoxIcon aria-hidden="true" className="size-5" />
        </span>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
            {equipmentLabel}
          </dt>
          <dd className="mt-1 text-sm text-gray-800 dark:text-gray-100">
            {equipmentName}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
            {brandLabel}
          </dt>
          <dd className="mt-1 text-sm text-gray-800 dark:text-gray-100">
            {equipmentBrand ?? emptyLabel}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
            {modelLabel}
          </dt>
          <dd className="mt-1 text-sm text-gray-800 dark:text-gray-100">
            {equipmentModel ?? emptyLabel}
          </dd>
        </div>
      </dl>

      <div className="mt-5 rounded-xl bg-gray-50 p-4 dark:bg-white/5">
        <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
          {issueLabel}
        </p>
        <p className="mt-1 text-sm leading-6 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
          {reportedIssue}
        </p>
      </div>
    </section>
  );
}
