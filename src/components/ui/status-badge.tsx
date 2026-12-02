import {
  CheckCircleIcon,
  ClockIcon,
  HourglassIcon,
  LoaderCircleIcon,
  OctagonAlertIcon,
  type IconProps,
} from "@/icons";
import { cn } from "@/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentType } from "react";

const statusBadgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      status: {
        pending:
          "border-status-pending/20 bg-status-pending-soft text-status-pending",
        progress:
          "border-status-progress/20 bg-status-progress-soft text-status-progress",
        action:
          "border-status-action/20 bg-status-action-soft text-status-action",
        completed:
          "border-status-completed/20 bg-status-completed-soft text-status-completed",
        rejected:
          "border-status-rejected/20 bg-status-rejected-soft text-status-rejected",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

const statusIcons: Record<StatusBadgeStatus, ComponentType<IconProps>> = {
  pending: ClockIcon,
  progress: LoaderCircleIcon,
  action: HourglassIcon,
  completed: CheckCircleIcon,
  rejected: OctagonAlertIcon,
};

type StatusBadgeStatus = NonNullable<
  VariantProps<typeof statusBadgeVariants>["status"]
>;

interface StatusBadgeProps extends VariantProps<typeof statusBadgeVariants> {
  className?: string;
  label: string;
  status: StatusBadgeStatus;
}

export function StatusBadge({
  className,
  label,
  status,
}: StatusBadgeProps) {
  const Icon = statusIcons[status];

  return (
    <span
      className={cn(statusBadgeVariants({ status }), className)}
      data-status={status}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
