import {
  BoxTappedIcon,
  CalendarIcon,
  ClockIcon,
  TagIcon,
} from "@/icons";
import { StatusBadge } from "@/components/ui/status-badge";

type StatusBadgeStatus =
  | "pending"
  | "progress"
  | "action"
  | "completed"
  | "rejected";

interface PublicOrderHeaderProps {
  heading: string;
  orderNumber: string;
  typeLabel: string;
  equipmentLabel: string;
  receivedAtLabel: string;
  statusUpdatedAtLabel: string;
  statusLabel: string;
  status: StatusBadgeStatus;
  equipmentFieldLabel: string;
  typeFieldLabel: string;
  receivedAtFieldLabel: string;
  statusUpdatedAtFieldLabel: string;
}

export default function PublicOrderHeader({
  heading,
  orderNumber,
  typeLabel,
  equipmentLabel,
  receivedAtLabel,
  statusUpdatedAtLabel,
  statusLabel,
  status,
  equipmentFieldLabel,
  typeFieldLabel,
  receivedAtFieldLabel,
  statusUpdatedAtFieldLabel,
}: PublicOrderHeaderProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-gray-900">
      <div className="border-b border-gray-100 px-5 py-5 sm:px-6 dark:border-gray-800">
        <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase dark:text-brand-300">
          {heading}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-white">
            {orderNumber}
          </h1>
          <StatusBadge status={status} label={statusLabel} />
        </div>
      </div>

      <dl className="grid gap-5 px-5 py-5 sm:grid-cols-2 xl:grid-cols-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
            <BoxTappedIcon aria-hidden="true" className="size-4" />
          </span>
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {equipmentFieldLabel}
            </dt>
            <dd className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-100">
              {equipmentLabel}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
            <TagIcon aria-hidden="true" className="size-4" />
          </span>
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {typeFieldLabel}
            </dt>
            <dd className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-100">
              {typeLabel}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
            <CalendarIcon aria-hidden="true" className="size-4" />
          </span>
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {receivedAtFieldLabel}
            </dt>
            <dd className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-100">
              {receivedAtLabel}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
            <ClockIcon aria-hidden="true" className="size-4" />
          </span>
          <div>
            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
              {statusUpdatedAtFieldLabel}
            </dt>
            <dd className="mt-1 text-sm font-medium text-gray-800 dark:text-gray-100">
              {statusUpdatedAtLabel}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
