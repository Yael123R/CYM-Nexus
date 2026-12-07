import {
  CheckIcon,
  DotIcon,
  LoaderCircleIcon,
  OctagonAlertIcon,
} from "@/icons";
import type { PublicTrackingStepState } from "@/lib/orders/public-tracking-steps";
import { cn } from "@/utils";

export interface TrackingStepperStep {
  key: string;
  label: string;
  state: PublicTrackingStepState;
}

interface TrackingStepperProps {
  title: string;
  ariaLabel: string;
  steps: TrackingStepperStep[];
  stateLabels: Record<PublicTrackingStepState, string>;
  attention: boolean;
  attentionTitle: string;
  attentionDescription: string;
}

const circleClasses: Record<PublicTrackingStepState, string> = {
  completed:
    "border-status-completed/20 bg-status-completed-soft text-status-completed",
  current: "border-brand-500 bg-brand-500 text-white shadow-focus-ring",
  pending:
    "border-gray-200 bg-white text-gray-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-500",
  attention:
    "border-status-action/20 bg-status-action-soft text-status-action",
};

const labelClasses: Record<PublicTrackingStepState, string> = {
  completed: "text-gray-900 dark:text-white",
  current: "text-brand-600 dark:text-brand-300",
  pending: "text-gray-500 dark:text-gray-400",
  attention: "text-status-action",
};

const lineClasses: Record<PublicTrackingStepState, string> = {
  completed: "bg-status-completed/30",
  current: "bg-brand-200 dark:bg-brand-500/30",
  pending: "bg-gray-200 dark:bg-gray-700",
  attention: "bg-status-action/30",
};

function StepIcon({ state }: { state: PublicTrackingStepState }) {
  if (state === "completed") {
    return <CheckIcon aria-hidden="true" className="size-4" />;
  }

  if (state === "current") {
    return <LoaderCircleIcon aria-hidden="true" className="size-4" />;
  }

  if (state === "attention") {
    return <OctagonAlertIcon aria-hidden="true" className="size-4" />;
  }

  return <DotIcon aria-hidden="true" className="size-4" />;
}

export default function TrackingStepper({
  title,
  ariaLabel,
  steps,
  stateLabels,
  attention,
  attentionTitle,
  attentionDescription,
}: TrackingStepperProps) {
  const hasAttention =
    attention || steps.some((step) => step.state === "attention");

  return (
    <section
      aria-labelledby="tracking-stepper-title"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-theme-xs sm:p-6 dark:border-gray-800 dark:bg-gray-900"
    >
      <h2
        id="tracking-stepper-title"
        className="text-base font-semibold text-gray-900 dark:text-white"
      >
        {title}
      </h2>

      {steps.length > 0 ? (
        <ol aria-label={ariaLabel} className="mt-6 flex flex-col sm:flex-row">
          {steps.map((step, index) => (
            <li
              key={step.key}
              aria-current={step.state === "current" ? "step" : undefined}
              className="relative flex flex-1 gap-3 pb-8 last:pb-0 sm:flex-col sm:items-center sm:pb-0"
            >
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute start-4 top-8 h-[calc(100%-2rem)] w-px sm:start-1/2 sm:top-4 sm:h-px sm:w-full",
                    lineClasses[step.state],
                  )}
                />
              ) : null}

              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border",
                  circleClasses[step.state],
                )}
              >
                <StepIcon state={step.state} />
              </span>

              <div className="min-w-0 sm:mt-3 sm:text-center">
                <p
                  className={cn(
                    "text-sm font-medium leading-5",
                    labelClasses[step.state],
                  )}
                >
                  {step.label}
                </p>
                <span className="sr-only">{stateLabels[step.state]}</span>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      {hasAttention ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-xl border border-status-action/20 bg-status-action-soft p-4 text-status-action"
        >
          <OctagonAlertIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0"
          />
          <div>
            <p className="text-sm font-semibold">{attentionTitle}</p>
            <p className="mt-1 text-sm leading-6">{attentionDescription}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
