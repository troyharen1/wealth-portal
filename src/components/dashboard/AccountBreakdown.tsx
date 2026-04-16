import { ACCOUNT_KIND_LABELS, type AccountKind } from "@/lib/enums";
import type { PortfolioSummary } from "@/lib/reporting/portfolio";
import { Delta } from "@/components/ui/Delta";
import { formatCurrency } from "@/lib/utils";

export function AccountBreakdown({ summary }: { summary: PortfolioSummary }) {
  const totalValue = summary.accounts.reduce((a, b) => a + b.value, 0) || 1;
  return (
    <div className="space-y-2.5">
      {summary.accounts.map((acct) => {
        const pct = (acct.value / totalValue) * 100;
        return (
          <div
            key={acct.id}
            className="rounded-lg border border-hairline bg-canvas-raised/40 p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[14px] font-medium text-ink">{acct.name}</div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] uppercase tracking-wider text-ink-ghost">
                  <span>{ACCOUNT_KIND_LABELS[acct.kind as AccountKind] ?? acct.kind}</span>
                  {acct.institution && (
                    <>
                      <span className="text-ink-ghost">·</span>
                      <span>{acct.institution}</span>
                    </>
                  )}
                  <span className="text-ink-ghost">·</span>
                  <span>{acct.holdingsCount} positions</span>
                </div>
              </div>
              <div className="text-right">
                <div className="num text-[15px] font-medium text-ink">
                  {formatCurrency(acct.value, { compact: true })}
                </div>
                <Delta pct={acct.gainPct} size="sm" />
              </div>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-canvas-elevated">
              <div
                className="h-full rounded-full bg-gradient-to-r from-champagne-300 to-champagne-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
