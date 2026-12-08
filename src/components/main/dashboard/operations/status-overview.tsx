import type { OrderStatus } from "@/generated/prisma/enums";
import {
  getOrderStatusTone,
  type OrderStatusTone,
} from "@/lib/orders/order-status";

export interface StatusOverviewRow {
  status: OrderStatus;
  label: string;
  count: number;
}

interface StatusOverviewProps {
  title: string;
  description: string;
  rows: StatusOverviewRow[];
  total: number;
  emptyLabel: string;
}

const barClasses: Record<OrderStatusTone, string> = {
  pending: "bg-gray-400 dark:bg-gray-500",
  progress: "bg-blue-500",
  action: "bg-amber-500",
  completed: "bg-green-500",
};

export default function StatusOverview({
  title,
  description,
  rows,
  total,
  emptyLabel,
}: StatusOverviewProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3">
      <h2 className="text-base font-medium text-gray-800 dark:text-white/90">
        {title}
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>

      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
          {emptyLabel}
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {rows.map((row) => {
            const percentage =
              total > 0 ? Math.round((row.count / total) * 100) : 0;

            return (
              <li key={row.status}>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-gray-700 dark:text-gray-300">
                    {row.label}
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {row.count}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className={`h-full rounded-full ${barClasses[getOrderStatusTone(row.status)]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
