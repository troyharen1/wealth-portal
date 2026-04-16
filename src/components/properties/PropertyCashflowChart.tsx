"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

export function PropertyCashflowChart({
  data,
}: {
  data: { month: string; income: number; expense: number; net: number }[];
}) {
  return (
    <div className="h-[280px]">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(25, 55, 110, 0.2)" />
          <XAxis dataKey="month" stroke="#3E4660" tick={{ fontSize: 11 }} />
          <YAxis
            stroke="#3E4660"
            tick={{ fontSize: 11 }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
          />
          <Tooltip
            contentStyle={{
              background: "rgba(4, 8, 20, 0.95)",
              border: "1px solid rgba(25, 55, 110, 0.35)",
              borderRadius: 10,
              fontSize: 12,
            }}
            formatter={(v: number) => formatCurrency(v)}
          />
          <Bar dataKey="income" fill="#4ADE80" radius={[6, 6, 0, 0]} />
          <Bar dataKey="expense" fill="#F87171" radius={[6, 6, 0, 0]} />
          <Bar dataKey="net" fill="#C9A96E" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
