import CymBrand from "@/components/common/cym-brand";
import { CheckIcon } from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";

type PreviewStepState = "done" | "current" | "pending";

interface PreviewStep {
  label: string;
  state: PreviewStepState;
}

interface HeroProps {
  badge: string;
  title: string;
  description: string;
  note: string;
  previewEyebrow: string;
  previewBadge: string;
  previewTitle: string;
  previewDescription: string;
  previewCaption: string;
  previewSteps: PreviewStep[];
  children?: ReactNode;
  decoration?: ReactNode;
}

export default function Hero({
  badge,
  title,
  description,
  note,
  previewEyebrow,
  previewBadge,
  previewTitle,
  previewDescription,
  previewCaption,
  previewSteps,
  children,
  decoration,
}: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-cym-navy">
      {decoration}

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <CymBrand nameClassName="hidden sm:block" size="md" tone="inverse" />

          <div className="mt-8">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-200">
              {badge}
            </span>
          </div>

          <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl sm:leading-tight">
            {title}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-gray-300 sm:text-lg sm:leading-8">
            {description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {children}
          </div>

          <p className="mt-6 flex max-w-lg items-start gap-2 text-sm leading-6 text-gray-400">
            <span
              aria-hidden="true"
              className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400"
            />
            <span>{note}</span>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden="true"
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-sm sm:p-7"
          >
            <div className="absolute -top-24 -right-20 size-56 rounded-full bg-brand-500/20 blur-3xl" />

            <div className="relative flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-widest text-brand-300 uppercase">
                  {previewEyebrow}
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  {previewDescription}
                </p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-gray-300">
                {previewBadge}
              </span>
            </div>

            <p className="relative mt-6 text-xl font-semibold tracking-tight text-white">
              {previewTitle}
            </p>

            <ol className="relative mt-6 space-y-4">
              {previewSteps.map((step) => {
                const done = step.state === "done";
                const current = step.state === "current";

                return (
                  <li key={step.label} className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border",
                        done &&
                          "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
                        current &&
                          "border-brand-400/40 bg-brand-500/20 text-brand-200",
                        step.state === "pending" &&
                          "border-white/10 bg-white/5 text-gray-500",
                      )}
                    >
                      {done ? (
                        <CheckIcon className="size-3.5" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-current"
                        />
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-sm",
                        current
                          ? "font-medium text-white"
                          : done
                            ? "text-gray-300"
                            : "text-gray-500",
                      )}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            <p className="relative mt-6 border-t border-white/10 pt-4 text-xs leading-5 text-gray-400">
              {previewCaption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
