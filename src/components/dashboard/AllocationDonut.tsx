"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/utils";
import type { PortfolioSummary } from "@/lib/reporting/portfolio";

const COLORS = ["#C9A96E", "#4ADE80", "#3B82F6", "#F87171", "#A78BFA", "#5A6380"];

export function AllocationDonut({ summary }: { summary: PortfolioSummary }) {
  const data = [
    { name: "Equities", value: summary.totals.equityValue },
    { name: "Crypto", value: summary.totals.cryptoValue },
    { name: "Cash", value: summary.totals.cashValue },
    { name: "Real Estate", value: summary.totals.realEstateValue },
  ].filter((d) => d.value > 0);

  const total = data.reduce((a, b) => a + b.value, 0);

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-[180px] w-[180px] shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Tooltip
              contentStyle={{
                background: "rgba(4, 8, 20, 0.95)",
                border: "1px solid rgba(25, 55, 110, 0.35)",
                borderRadius: 10,
                fontSize: 12,
                color: "#F5F5F4",
              }}
              formatter={(v: number, n: string) => [formatCurrency(v), n]}
            />
            <Pie
              data={data}
              dataKey="value"
              innerRadius={62}
              outerRadius={86}
              strokeWidth={0}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="eyebrow mb-1">Total</div>
          <div className="num font-display text-[20px] text-ink">
            {formatCurrency(total, { compact: true })}
          </div>
        </div>
      </div>
      <ul className="flex-1 space-y-2.5">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between text-[12px]">
            <span className="flex items-center gap-2 text-ink-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: COLORS[i] }}
              />
              {d.name}
            </span>
            <span className="num text-ink">
              {((d.value / total) * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
