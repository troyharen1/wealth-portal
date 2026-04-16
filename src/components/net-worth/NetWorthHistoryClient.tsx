"use client";

import { useState, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

const RANGES = [
  { key: "1W", days: 7 },
  { key: "1M", days: 30 },
  { key: "6M", days: 180 },
  { key: "1Y", days: 365 },
  { key: "3Y", days: 1095 },
  { key: "ALL", days: 99999 },
];

export function NetWorthHistoryClient({ snapshots }: { snapshots: any[] }) {
  const [range, setRange] = useState("6M");
  const days = RANGES.find((r) => r.key === range)?.days ?? 180;

  const filtered = useMemo(() => {
    const cutoff = Date.now() - days * 86400000;
    return snapshots
      .filter((s) => new Date(s.date).getTime() >= cutoff)
      .map((s) => ({
        date: new Date(s.date).getTime(),
        total: s.totalValue,
        liquid: s.liquidValue,
        realEstate: s.realEstateValue,
        cash: s.cashValue,
      }));
  }, [snapshots, days]);

  const start = filtered[0]?.total ?? 0;
  const end = filtered.at(-1)?.total ?? 0;
  const change = end - start;
  const changePct = start ? (change / start) * 100 : 0;

  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <BigStat label="Current" value={formatCurrency(end)} />
        <BigStat label="Period start" value={formatCurrency(start)} />
        <BigStat
          label="Change"
          value={`${formatCurrency(change, { sign: true })} · ${changePct.toFixed(2)}%`}
          accent={change >= 0 ? "gain" : "loss"}
        />
      </div>

      <Card className="mb-6">
        <CardHeader
          eyebrow="History"
          title="Net worth progression"
          action={
            <div className="flex gap-1">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  onClick={() => setRange(r.key)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition",
                    range === r.key
                      ? "bg-canvas-elevated text-champagne"
                      : "text-ink-ghost hover:text-ink-muted"
                  )}
                >
                  {r.key}
                </button>
              ))}
            </div>
          }
        />
        <CardBody>
          <div className="h-[340px]">
            <ResponsiveContainer>
              <AreaChart data={filtered}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C9A96E" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#C9A96E" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="liquidGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4ADE80" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#4ADE80" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="reGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(25, 55, 110, 0.2)" />
                <XAxis
                  dataKey="date"
                  stroke="#3E4660"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => new Date(v).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                />
                <YAxis
                  stroke="#3E4660"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `$${(v / 1000000).toFixed(2)}M`}
                />
                <Tooltip
                  contentStyle={{
                    background: "rgba(4, 8, 20, 0.95)",
                    border: "1px solid rgba(25, 55, 110, 0.35)",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                  labelFormatter={(v) => formatDate(new Date(v), "long")}
                  formatter={(v: number, name: string) => [formatCurrency(v), name]}
                />
                <Area type="monotone" dataKey="realEstate" stackId="1" stroke="#3B82F6" fill="url(#reGrad)" />
                <Area type="monotone" dataKey="liquid" stackId="1" stroke="#4ADE80" fill="url(#liquidGrad)" />
                <Area type="monotone" dataKey="cash" stackId="1" stroke="#C9A96E" fill="url(#totalGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center justify-center gap-6 text-[11px]">
            <Legend color="#3B82F6" label="Real Estate" />
            <Legend color="#4ADE80" label="Liquid Investments" />
            <Legend color="#C9A96E" label="Cash" />
          </div>
        </CardBody>
      </Card>
    </>
  );
}

function BigStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "gain" | "loss";
}) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas-raised/40 p-6">
      <div className="eyebrow mb-2">{label}</div>
      <div
        className={cn(
          "num font-display text-[30px] tracking-tight",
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

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2 text-ink-muted">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
