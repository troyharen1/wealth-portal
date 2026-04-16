import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import type { PortfolioSummary } from "@/lib/reporting/portfolio";
import { formatCurrency, formatDate, formatPct } from "@/lib/utils";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { NetWorthHistoryChart } from "./NetWorthHistoryChart";
import { AllocationDonut } from "./AllocationDonut";
import { TopMovers } from "./TopMovers";
import { AccountBreakdown } from "./AccountBreakdown";
import { prisma } from "@/lib/prisma";
import { ACCOUNT_KIND_LABELS } from "@/lib/enums";

export async function Dashboard({ summary }: { summary: PortfolioSummary }) {
  const snapshots = await prisma.netWorthSnapshot.findMany({
    where: { portfolioId: summary.portfolio.id },
    orderBy: { date: "asc" },
  });

  const today = snapshots.at(-1);
  const yesterday = snapshots.at(-2);
  const weekAgo = snapshots.at(-8);
  const monthAgo = snapshots.at(-31);

  const liveTotal =
    summary.totals.netWorth ||
    today?.totalValue ||
    0;

  const dayDelta = today && yesterday ? today.totalValue - yesterday.totalValue : summary.totals.dayChangeAbs;
  const dayPct = today && yesterday && yesterday.totalValue ? ((today.totalValue - yesterday.totalValue) / yesterday.totalValue) * 100 : summary.totals.dayChangePct;
  const weekPct = today && weekAgo && weekAgo.totalValue ? ((today.totalValue - weekAgo.totalValue) / weekAgo.totalValue) * 100 : 0;
  const monthPct = today && monthAgo && monthAgo.totalValue ? ((today.totalValue - monthAgo.totalValue) / monthAgo.totalValue) * 100 : 0;

  const isTrust = summary.portfolio.kind === "TRUST";

  return (
    <div className="space-y-10 animate-fade-up">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-2xl border border-hairline bg-canvas-raised/40 p-10">
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full bg-champagne-400/[0.05] blur-3xl" />
        <div className="absolute -left-10 bottom-0 h-[260px] w-[260px] rounded-full bg-gain/[0.04] blur-3xl" />

        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="eyebrow">Total Net Worth</span>
              <span className="pill">
                <span className="pulse-dot" />
                Live
              </span>
            </div>

            <h1 className="font-display num text-display-xl mt-3 text-ink">
              {formatCurrency(liveTotal)}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Delta value={dayDelta} pct={dayPct} size="lg" />
              <span className="text-[12px] uppercase tracking-widest text-ink-ghost">
                Today · {formatDate(new Date(), "long")}
              </span>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-x-10 gap-y-4">
              <Stat label="1W" value={formatPct(weekPct)} positive={weekPct >= 0} />
              <Stat label="1M" value={formatPct(monthPct)} positive={monthPct >= 0} />
              <Stat
                label="YTD Gain"
                value={formatCurrency(summary.totals.totalGain, { compact: true, sign: true })}
                positive={summary.totals.totalGain >= 0}
              />
              <Stat
                label="Liquid"
                value={formatCurrency(summary.totals.liquidValue + summary.totals.cashValue, { compact: true })}
              />
              {isTrust && (
                <Stat
                  label="Real Estate"
                  value={formatCurrency(summary.totals.realEstateValue, { compact: true })}
                />
              )}
              <Stat
                label="Cost Basis"
                value={formatCurrency(summary.totals.costBasis, { compact: true })}
              />
            </div>
          </div>

          <NetWorthHistoryChart snapshots={snapshots} />
        </div>
      </section>

      {/* SECONDARY ROW */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader eyebrow="Allocation" title="Asset Mix" />
          <CardBody>
            <AllocationDonut summary={summary} />
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            eyebrow="Top Movers"
            title="Today's biggest contributors"
            action={
              <Link
                href="/holdings"
                className="text-[11px] uppercase tracking-[0.12em] text-champagne hover:text-champagne-300"
              >
                View all →
              </Link>
            }
          />
          <CardBody>
            <TopMovers holdings={summary.holdings} />
          </CardBody>
        </Card>
      </section>

      {/* THIRD ROW */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader eyebrow="Account Breakdown" title="By account" />
          <CardBody>
            <AccountBreakdown summary={summary} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader eyebrow="Concentration" title="Largest positions" />
          <CardBody>
            <ConcentrationList summary={summary} />
          </CardBody>
        </Card>
      </section>

      {/* TRUST-ONLY */}
      {isTrust && summary.properties.length > 0 && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              eyebrow="Real Estate"
              title="Trust property holdings"
              action={
                <Link
                  href="/real-estate"
                  className="text-[11px] uppercase tracking-[0.12em] text-champagne hover:text-champagne-300"
                >
                  View all →
                </Link>
              }
            />
            <CardBody>
              <PropertiesPreview summary={summary} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader eyebrow="Operating" title="Cash flow snapshot" />
            <CardBody>
              <TrustCashflowSnapshot summary={summary} />
            </CardBody>
          </Card>
        </section>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div>
      <div className="eyebrow mb-1.5">{label}</div>
      <div
        className={`num text-[20px] font-medium tracking-tight ${
          positive === undefined
            ? "text-ink"
            : positive
              ? "text-gain"
              : "text-loss"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function ConcentrationList({ summary }: { summary: PortfolioSummary }) {
  const top = [...summary.holdings]
    .filter((h) => h.kind !== "CASH")
    .sort((a, b) => b.marketValue - a.marketValue)
    .slice(0, 6);
  const total = summary.totals.liquidValue || 1;
  return (
    <div className="space-y-3">
      {top.map((h) => {
        const pct = (h.marketValue / total) * 100;
        return (
          <Link
            key={h.id}
            href={`/assets/${encodeURIComponent(h.symbol)}`}
            className="group block"
          >
            <div className="mb-1 flex items-center justify-between text-[12px]">
              <span className="font-mono text-ink group-hover:text-champagne">
                {h.symbol}
              </span>
              <span className="num text-ink-muted">{pct.toFixed(1)}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-canvas-elevated">
              <div
                className="h-full rounded-full bg-gradient-to-r from-champagne-300 to-champagne-500"
                style={{ width: `${Math.min(pct * 2.5, 100)}%` }}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function PropertiesPreview({ summary }: { summary: PortfolioSummary }) {
  return (
    <div className="space-y-3">
      {summary.properties.map((p) => (
        <Link
          key={p.id}
          href={`/properties/${p.id}`}
          className="group flex items-center justify-between rounded-lg border border-hairline bg-canvas-raised/40 p-4 transition hover:border-hairline-strong hover:bg-canvas-elevated"
        >
          <div>
            <div className="text-[14px] font-medium text-ink group-hover:text-champagne">
              {p.name}
            </div>
            <div className="mt-0.5 text-[11px] uppercase tracking-wider text-ink-ghost">
              {p.city}, {p.state} · {p.occupancy.toLowerCase()}
            </div>
          </div>
          <div className="text-right">
            <div className="num text-[14px] font-medium text-ink">
              {formatCurrency(p.equity, { compact: true })}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-ink-ghost">
              equity
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

function TrustCashflowSnapshot({ summary }: { summary: PortfolioSummary }) {
  const monthlyRent = summary.properties.reduce((a, p) => a + p.monthlyRent, 0);
  const annualRent = monthlyRent * 12;
  const totalEquity = summary.properties.reduce((a, p) => a + p.equity, 0);
  return (
    <div className="space-y-4">
      <div>
        <div className="eyebrow mb-1">Gross monthly rent</div>
        <div className="num font-display text-[32px] text-ink">
          {formatCurrency(monthlyRent)}
        </div>
      </div>
      <div className="divider" />
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="eyebrow mb-1">Annualized</div>
          <div className="num text-[14px] font-medium text-ink">
            {formatCurrency(annualRent, { compact: true })}
          </div>
        </div>
        <div>
          <div className="eyebrow mb-1">Total RE Equity</div>
          <div className="num text-[14px] font-medium text-ink">
            {formatCurrency(totalEquity, { compact: true })}
          </div>
        </div>
      </div>
      <Link
        href="/reporting"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-hairline bg-canvas-elevated px-4 py-2.5 text-[12px] font-medium text-champagne transition hover:border-champagne/40"
      >
        Open income reports <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
