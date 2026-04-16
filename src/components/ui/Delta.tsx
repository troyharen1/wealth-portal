import { cn, formatCurrency, formatPct } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function Delta({
  value,
  pct,
  size = "md",
  showIcon = true,
  className,
}: {
  value?: number;
  pct?: number;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}) {
  const isPositive = (value ?? pct ?? 0) >= 0;
  const sizes = {
    sm: "text-[11px] gap-1",
    md: "text-[13px] gap-1.5",
    lg: "text-[15px] gap-2",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium num",
        isPositive ? "text-gain" : "text-loss",
        sizes[size],
        className
      )}
    >
      {showIcon &&
        (isPositive ? (
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
        ) : (
          <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={2.5} />
        ))}
      {value !== undefined && formatCurrency(value, { sign: true })}
      {pct !== undefined && (
        <span className={value !== undefined ? "opacity-70" : undefined}>
          {value !== undefined && " · "}
          {formatPct(pct)}
        </span>
      )}
    </span>
  );
}
