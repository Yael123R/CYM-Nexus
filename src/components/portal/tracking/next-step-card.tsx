import { ArrowRightIcon } from "@/icons";

interface NextStepCardProps {
  title: string;
  description: string;
}

export default function NextStepCard({
  title,
  description,
}: NextStepCardProps) {
  return (
    <section className="rounded-2xl border border-brand-100 bg-brand-50/60 p-5 shadow-theme-xs sm:p-6 dark:border-brand-500/20 dark:bg-brand-500/5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
          <ArrowRightIcon aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-gray-700 dark:text-gray-300">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
