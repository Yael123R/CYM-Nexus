import type { ReactNode } from "react";

interface DetailRowProps {
  label: string;
  value: ReactNode;
}

export default function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="grid gap-1 border-b border-gray-100 py-2.5 last:border-b-0 sm:grid-cols-[10rem_1fr] sm:gap-4 dark:border-gray-800">
      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
        {label}
      </dt>
      <dd className="text-sm break-words whitespace-pre-wrap text-gray-800 dark:text-white/90">
        {value}
      </dd>
    </div>
  );
}
