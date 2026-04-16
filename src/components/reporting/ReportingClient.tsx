"use client";

import { useState } from "react";
import { Plus, Upload, FileText, Trash2 } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import type { CashflowReport } from "@/lib/reporting/cashflow";
import { IncomeStatementModal } from "./IncomeStatementModal";
import { CsvImportModal } from "./CsvImportModal";
import { deleteIncomeStatement } from "@/app/actions";
import { useRouter } from "next/navigation";

const COLORS = ["#C9A96E", "#4ADE80", "#3B82F6", "#F87171", "#A78BFA", "#5A6380", "#F87171"];

export function ReportingClient({
  report,
  properties,
  statements,
}: {
  report: CashflowReport;
  properties: any[];
  statements: any[];
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const router = useRouter();

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div className="eyebrow">{report.periodLabel}</div>
        <div className="flex gap-2">
          <button onClick={() => setCsvOpen(true)} className="btn">
            <Upload className="h-4 w-4" /> Import CSV
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4" /> Add Statement
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Kpi label="Total Income" value={formatCurrency(report.totals.income, { compact: true })} accent="gain" />
        <Kpi label="Operating Expenses" value={formatCurrency(report.totals.expenses, { compact: true })} accent="loss" />
        <Kpi label="NOI" value={formatCurrency(report.totals.noi, { compact: true })} accent="champagne" />
        <Kpi label="Debt Service" value={formatCurrency(report.totals.debtService, { compact: true })} />
        <Kpi
          label="Net Cash Flow"
          value={formatCurrency(report.totals.netCashFlow, { compact: true })}
          accent={report.totals.netCashFlow >= 0 ? "gain" : "loss"}
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader eyebrow="Trend" title="Monthly income vs expenses" />
          <CardBody>
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart data={report.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(25, 55, 110, 0.2)" />
                  <XAxis dataKey="month" stroke="#3E4660" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#3E4660" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(4, 8, 20, 0.95)",
                      border: "1px solid rgba(25, 55, 110, 0.35)",
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#7A839E" }} />
                  <Bar dataKey="income" fill="#4ADE80" radius={[6, 6, 0, 0]} name="Income" />
                  <Bar dataKey="expenses" fill="#F87171" radius={[6, 6, 0, 0]} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader eyebrow="Breakdown" title="Operating expense mix" />
          <CardBody>
            <div className="h-[200px]">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={report.expenseBreakdown}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={2}
                  >
                    {report.expenseBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(4, 8, 20, 0.95)",
                      border: "1px solid rgba(25, 55, 110, 0.35)",
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-1.5">
              {report.expenseBreakdown.slice(0, 5).map((e, i) => (
                <li key={e.category} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-2 text-ink-muted">
                    <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} />
                    {e.category}
                  </span>
                  <span className="num text-ink">{formatCurrency(e.amount, { compact: true })}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader eyebrow="Per Property" title="Cash flow rollup" />
        <CardBody>
          <table className="w-full">
            <thead>
              <tr className="border-b border-hairline">
                <th className="py-2 text-left text-[10px] uppercase tracking-wider text-ink-ghost">Property</th>
                <th className="py-2 text-right text-[10px] uppercase tracking-wider text-ink-ghost">Statements</th>
                <th className="py-2 text-right text-[10px] uppercase tracking-wider text-ink-ghost">Income</th>
                <th className="py-2 text-right text-[10px] uppercase tracking-wider text-ink-ghost">Expenses</th>
                <th className="py-2 text-right text-[10px] uppercase tracking-wider text-ink-ghost">NOI</th>
                <th className="py-2 text-right text-[10px] uppercase tracking-wider text-ink-ghost">Debt</th>
                <th className="py-2 text-right text-[10px] uppercase tracking-wider text-ink-ghost">Net Cash Flow</th>
              </tr>
            </thead>
            <tbody>
              {report.perProperty.map((p) => (
                <tr key={p.propertyId} className="border-b border-hairline-soft">
                  <td className="py-3 text-[13px] font-medium text-ink">{p.propertyName}</td>
                  <td className="py-3 text-right text-[12px] text-ink-muted num">{p.statementCount}</td>
                  <td className="py-3 text-right num text-[13px] text-gain">
                    {formatCurrency(p.totalIncome, { compact: true })}
                  </td>
                  <td className="py-3 text-right num text-[13px] text-loss">
                    {formatCurrency(p.totalExpenses, { compact: true })}
                  </td>
                  <td className="py-3 text-right num text-[13px] text-ink">
                    {formatCurrency(p.noi, { compact: true })}
                  </td>
                  <td className="py-3 text-right num text-[13px] text-ink-muted">
                    {formatCurrency(p.debtService, { compact: true })}
                  </td>
                  <td
                    className={cn(
                      "py-3 text-right num text-[14px] font-medium",
                      p.netCashFlow >= 0 ? "text-gain" : "text-loss"
                    )}
                  >
                    {formatCurrency(p.netCashFlow, { compact: true, sign: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          eyebrow="History"
          title="Recent income statements"
          action={
            <span className="text-[11px] text-ink-ghost">{statements.length} entries</span>
          }
        />
        <CardBody className="px-0 pb-0">
          <div className="divide-y divide-hairline-soft">
            {statements.map((s: any) => {
              const income = s.lines
                .filter((l: any) => l.category === "INCOME")
                .reduce((a: number, l: any) => a + l.amount, 0);
              const expense = s.lines
                .filter((l: any) => l.category === "EXPENSE")
                .reduce((a: number, l: any) => a + l.amount, 0);
              return (
                <div
                  key={s.id}
                  className="group flex items-center justify-between px-6 py-4 transition hover:bg-canvas-raised/40"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-md border border-hairline bg-canvas-elevated p-2">
                      <FileText className="h-4 w-4 text-champagne" />
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-ink">{s.property.name}</div>
                      <div className="text-[11px] text-ink-faint">
                        {formatDate(s.periodStart, "month")} · {s.lines.length} lines
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="num text-[13px] text-gain">+{formatCurrency(income, { compact: true })}</div>
                      <div className="num text-[11px] text-loss">−{formatCurrency(expense, { compact: true })}</div>
                    </div>
                    <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        onClick={() => {
                          setEditing(s);
                          setModalOpen(true);
                        }}
                        className="btn btn-ghost"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm("Delete statement?")) {
                            await deleteIncomeStatement(s.id);
                            router.refresh();
                          }
                        }}
                        className="rounded p-1.5 text-ink-ghost hover:text-loss"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {statements.length === 0 && (
              <div className="py-12 text-center text-[13px] text-ink-muted">
                No income statements yet. Add one or import a CSV to get started.
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      <IncomeStatementModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        properties={properties}
        editing={editing}
      />
      <CsvImportModal open={csvOpen} onOpenChange={setCsvOpen} />
    </>
  );
}

function Kpi({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "gain" | "loss" | "champagne";
}) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas-raised/40 p-5">
      <div className="eyebrow mb-2">{label}</div>
      <div
        className={cn(
          "num font-display text-[24px] tracking-tight",
          accent === "gain" && "text-gain",
          accent === "loss" && "text-loss",
          accent === "champagne" && "text-champagne",
          !accent && "text-ink"
        )}
      >
        {value}
      </div>
    </div>
  );
}
