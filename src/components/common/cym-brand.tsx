import { cn } from "@/utils";

type BrandSize = "sm" | "md" | "lg";
type BrandTone = "default" | "inverse";

interface CymBrandProps {
  className?: string;
  nameClassName?: string;
  showName?: boolean;
  size?: BrandSize;
  tone?: BrandTone;
}

const markSizes: Record<BrandSize, string> = {
  sm: "size-9 rounded-lg text-[10px]",
  md: "size-10 rounded-xl text-[11px]",
  lg: "size-14 rounded-2xl text-sm",
};

const nameSizes: Record<BrandSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg",
};

export default function CymBrand({
  className,
  nameClassName,
  showName = true,
  size = "md",
  tone = "default",
}: CymBrandProps) {
  const inverse = tone === "inverse";

  return (
    <span
      aria-label="CYM Computadoras e Ingeniería"
      className={cn("inline-flex items-center gap-3", className)}
      role="img"
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center bg-brand-500 font-bold tracking-tight text-white shadow-theme-sm",
          markSizes[size],
        )}
      >
        CYM
      </span>

      {showName && (
        <span
          className={cn(
            "max-w-[10rem] font-semibold leading-tight tracking-tight",
            inverse ? "text-white" : "text-cym-navy dark:text-white",
            nameSizes[size],
            nameClassName,
          )}
        >
          Computadoras e Ingeniería
        </span>
      )}
    </span>
  );
}
