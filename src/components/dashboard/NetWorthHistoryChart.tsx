"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import { cn, formatCurrency } from "@/lib/utils";

const RANGES = [
  { key: "1W", days: 7 },
  { key: "1M", days: 30 },
  { key: "6M", days: 180 },
  { key: "1Y", days: 365 },
  { key: "3Y", days: 1095 },
  { key: "ALL", days: 9999 },
];

export function NetWorthHistoryChart({
  snapshots,
}: {
  snapshots: { date: Date | string; totalValue: number }[];
}) {
  const [range, setRange] = useState("6M");
  const days = RANGES.find((r) => r.key === range)?.days ?? 180;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const filtered = snapshots
    .filter((s) => new Date(s.date).getTime() >= cutoff)
    .map((s) => ({
      date: new Date(s.date).getTime(),
      value: s.totalValue,
    }));

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-center justify-end gap-1">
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
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filtered} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="nwGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C9A96E" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#C9A96E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <YAxis hide domain={["dataMin - 5000", "dataMax + 5000"]} />
            <Tooltip
              cursor={{ stroke: "rgba(40, 75, 140, 0.35)", strokeWidth: 1 }}
              contentStyle={{
                background: "rgba(4, 8, 20, 0.95)",
                border: "1px solid rgba(25, 55, 110, 0.35)",
                borderRadius: 10,
                fontSize: 12,
                color: "#F5F5F4",
              }}
              labelFormatter={(v) =>
                new Date(v).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              }
              formatter={(v: number) => [formatCurrency(v), "Net Worth"]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#C9A96E"
              strokeWidth={2}
              fill="url(#nwGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
