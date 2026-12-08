import type { ReactNode } from "react";

interface MetricCardProps {
  label: string;
  value: number;
  hint: string;
  icon: ReactNode;
  accent: "brand" | "blue" | "amber" | "green";
}

const accentClasses = {
  brand: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300",
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
  green:
    "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-300",
} as const;

export default function MetricCard({
  label,
  value,
  hint,
  icon,
  accent,
}: MetricCardProps) {
  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
        <span
          className={`flex size-11 items-center justify-center rounded-xl ${accentClasses[accent]}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
    </article>
  );
}
