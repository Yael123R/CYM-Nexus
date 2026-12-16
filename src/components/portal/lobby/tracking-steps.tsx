import type { ReactNode } from "react";

interface TrackingStep {
  number: string;
  title: string;
  description: string;
  icon: ReactNode;
}

interface TrackingStepsProps {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  steps: TrackingStep[];
}

export default function TrackingSteps({
  id,
  eyebrow,
  title,
  description,
  steps,
}: TrackingStepsProps) {
  const titleId = id ? `${id}-title` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 py-14 sm:px-6 sm:py-16"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-widest text-brand-600 uppercase dark:text-brand-300">
          {eyebrow}
        </p>
        <h2
          id={titleId}
          className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl dark:text-white"
        >
          {title}
        </h2>
        <p className="mt-3 text-base leading-7 text-gray-600 dark:text-gray-300">
          {description}
        </p>
      </div>

      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <li
            key={step.number}
            className="relative rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between gap-4">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
              >
                {step.icon}
              </span>
              <span
                aria-hidden="true"
                className="text-sm font-semibold tracking-widest text-gray-300 dark:text-gray-600"
              >
                {step.number}
              </span>
            </div>

            <h3 className="mt-5 text-base font-semibold text-gray-900 dark:text-white">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
