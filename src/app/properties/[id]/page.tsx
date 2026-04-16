import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { OCCUPANCY_LABELS, PROPERTY_TYPE_LABELS, type OccupancyStatus, type PropertyType } from "@/lib/enums";
import { PropertyCashflowChart } from "@/components/properties/PropertyCashflowChart";

export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await prisma.property.findUnique({
    where: { id: params.id },
    include: {
      statements: {
        include: { lines: true },
        orderBy: { periodStart: "asc" },
      },
    },
  });
  if (!property) notFound();

  const equity = property.marketValue - property.debtBalance;
  const ltv = property.marketValue ? (property.debtBalance / property.marketValue) * 100 : 0;
  const annualRent = property.monthlyRent * 12;
  const grossYield = property.marketValue ? (annualRent / property.marketValue) * 100 : 0;

  // Aggregate stats
  let totalIncome = 0;
  let totalExpense = 0;
  let totalDebt = 0;
  const monthly: { month: string; income: number; expense: number; net: number }[] = [];

  for (const s of property.statements) {
    let inc = 0;
    let exp = 0;
    let debt = 0;
    for (const l of s.lines) {
      if (l.category === "INCOME") inc += l.amount;
      else {
        if (/debt|mortgage/i.test(l.subcategory)) debt += l.amount;
        else exp += l.amount;
      }
    }
    totalIncome += inc;
    totalExpense += exp;
    totalDebt += debt;
    monthly.push({
      month: new Date(s.periodStart).toLocaleDateString("en-US", { month: "short" }),
      income: inc,
      expense: exp,
      net: inc - exp - debt,
    });
  }
  const noi = totalIncome - totalExpense;
  const net = noi - totalDebt;
  const capRate = property.marketValue ? (noi / property.marketValue) * 100 : 0;

  return (
    <div className="space-y-8 animate-fade-up">
      <Link
        href="/real-estate"
        className="inline-flex items-center gap-2 text-[12px] uppercase tracking-wider text-ink-ghost hover:text-ink-muted"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to real estate
      </Link>

      {/* HERO */}
      <section className="relative overflow-hidden rounded-2xl border border-hairline bg-canvas-raised/40 p-10">
        <div className="absolute -right-24 -top-32 h-[340px] w-[340px] rounded-full bg-champagne-400/[0.06] blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="eyebrow">{PROPERTY_TYPE_LABELS[property.type as PropertyType]}</span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider",
                property.occupancy === "OCCUPIED"
                  ? "border-gain/30 bg-gain/10 text-gain"
                  : "border-hairline-strong bg-canvas-elevated text-ink-muted"
              )}
            >
              {OCCUPANCY_LABELS[property.occupancy as OccupancyStatus]}
            </span>
          </div>
          <h1 className="mt-3 font-display text-display-lg tracking-tight text-ink">
            {property.name}
          </h1>
          <div className="mt-2 flex items-center gap-2 text-[13px] text-ink-muted">
            <MapPin className="h-3.5 w-3.5" />
            {property.address}, {property.city}, {property.state} {property.zip}
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-10 gap-y-6 md:grid-cols-4">
            <Big label="Market Value" value={formatCurrency(property.marketValue, { compact: true })} />
            <Big label="Debt Balance" value={formatCurrency(property.debtBalance, { compact: true })} />
            <Big label="Equity" value={formatCurrency(equity, { compact: true })} accent />
            <Big label="LTV" value={`${ltv.toFixed(0)}%`} />
          </div>
        </div>
      </section>

      {/* OPERATING METRICS */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <KpiCard label="Monthly Rent" value={formatCurrency(property.monthlyRent)} />
        <KpiCard label="Annual Rent" value={formatCurrency(annualRent, { compact: true })} />
        <KpiCard label="Gross Yield" value={`${grossYield.toFixed(2)}%`} />
        <KpiCard label="NOI (period)" value={formatCurrency(noi, { compact: true })} accent="champagne" />
        <KpiCard label="Cap Rate" value={`${capRate.toFixed(2)}%`} accent="champagne" />
      </section>

      {/* CASH FLOW CHART */}
      <Card>
        <CardHeader eyebrow="Performance" title="Monthly cash flow" />
        <CardBody>
          <PropertyCashflowChart data={monthly} />
        </CardBody>
      </Card>

      {/* INCOME STATEMENT DRILL */}
      <Card>
        <CardHeader eyebrow="History" title="Income statements" />
        <CardBody className="px-0 pb-0">
          <div className="divide-y divide-hairline-soft">
            {property.statements.length === 0 && (
              <div className="py-12 text-center text-[13px] text-ink-muted">
                No income statements recorded yet for this property.
              </div>
            )}
            {[...property.statements].reverse().map((s) => {
              const inc = s.lines.filter((l) => l.category === "INCOME").reduce((a, b) => a + b.amount, 0);
              const exp = s.lines.filter((l) => l.category === "EXPENSE").reduce((a, b) => a + b.amount, 0);
              return (
                <div key={s.id} className="px-6 py-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="text-[13px] font-medium text-ink">
                      {formatDate(s.periodStart, "month")}
                    </div>
                    <div className="flex items-center gap-4 text-[12px]">
                      <span className="num text-gain">+{formatCurrency(inc, { compact: true })}</span>
                      <span className="num text-loss">−{formatCurrency(exp, { compact: true })}</span>
                      <span className={`num font-medium ${inc - exp >= 0 ? "text-ink" : "text-loss"}`}>
                        {formatCurrency(inc - exp, { compact: true, sign: true })}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <div className="eyebrow mb-1.5">Income</div>
                      {s.lines
                        .filter((l) => l.category === "INCOME")
                        .map((l) => (
                          <div key={l.id} className="flex justify-between text-[12px]">
                            <span className="text-ink-muted">
                              {l.subcategory} · {l.label}
                            </span>
                            <span className="num text-gain">{formatCurrency(l.amount)}</span>
                          </div>
                        ))}
                    </div>
                    <div>
                      <div className="eyebrow mb-1.5">Expenses</div>
                      {s.lines
                        .filter((l) => l.category === "EXPENSE")
                        .map((l) => (
                          <div key={l.id} className="flex justify-between text-[12px]">
                            <span className="text-ink-muted">
                              {l.subcategory} · {l.label}
                            </span>
                            <span className="num text-loss">{formatCurrency(l.amount)}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function Big({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <div className="eyebrow mb-1.5">{label}</div>
      <div
        className={cn(
          "num font-display text-[28px] tracking-tight",
          accent ? "text-champagne" : "text-ink"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "champagne" | "gain" | "loss";
}) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas-raised/40 p-5">
      <div className="eyebrow mb-2">{label}</div>
      <div
        className={cn(
          "num font-display text-[22px] tracking-tight",
          accent === "champagne" && "text-champagne",
          accent === "gain" && "text-gain",
          accent === "loss" && "text-loss",
          !accent && "text-ink"
        )}
      >
        {value}
      </div>
    </div>
  );
}
