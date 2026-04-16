import Link from "next/link";
import type { EnrichedHolding } from "@/lib/reporting/portfolio";
import { Delta } from "@/components/ui/Delta";
import { formatCurrency } from "@/lib/utils";

export function TopMovers({ holdings }: { holdings: EnrichedHolding[] }) {
  const sorted = [...holdings]
    .filter((h) => h.kind !== "CASH")
    .sort((a, b) => Math.abs(b.dayChangeAbs) - Math.abs(a.dayChangeAbs))
    .slice(0, 6);

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {sorted.map((h) => (
        <Link
          key={h.id}
          href={`/assets/${encodeURIComponent(h.symbol)}`}
          className="group flex items-center justify-between rounded-lg border border-hairline bg-canvas-raised/40 px-4 py-3 transition hover:border-hairline-strong hover:bg-canvas-elevated"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[13px] font-medium text-ink group-hover:text-champagne">
                {h.symbol}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-ink-ghost">
                {h.kind === "CRYPTO" ? "crypto" : h.sector ?? "—"}
              </span>
            </div>
            <div className="mt-1 truncate text-[11px] text-ink-faint">{h.name}</div>
          </div>
          <div className="ml-4 text-right">
            <div className="num text-[13px] font-medium text-ink">
              {formatCurrency(h.marketValue, { compact: true })}
            </div>
            <Delta value={h.dayChangeAbs} pct={h.dayChangePct} size="sm" />
          </div>
        </Link>
      ))}
    </div>
  );
}
