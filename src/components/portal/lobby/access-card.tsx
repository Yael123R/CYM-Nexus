import { cn } from "@/utils";
import type { ReactNode } from "react";

type AccessCardTone = "light" | "dark";

interface AccessCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  children?: ReactNode;
  tone?: AccessCardTone;
}

export default function AccessCard({
  title,
  description,
  icon,
  children,
  tone = "light",
}: AccessCardProps) {
  const dark = tone === "dark";

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-3xl border p-6 shadow-theme-xs sm:p-8",
        dark
          ? "border-cym-navy bg-cym-navy text-white shadow-theme-lg"
          : "border-gray-200 bg-white text-gray-900 dark:border-gray-800 dark:bg-gray-900 dark:text-white",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-12 items-center justify-center rounded-2xl",
          dark
            ? "bg-white/10 text-brand-300"
            : "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300",
        )}
      >
        {icon}
      </span>

      <h2 className="mt-6 text-xl font-semibold tracking-tight">{title}</h2>
      <p
        className={cn(
          "mt-3 text-sm leading-6",
          dark ? "text-gray-300" : "text-gray-600 dark:text-gray-300",
        )}
      >
        {description}
      </p>

      {children && <div className="mt-6 flex-1 pt-2">{children}</div>}
    </article>
  );
}
