"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2, Pencil, ArrowUpDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { HoldingFormModal } from "./HoldingFormModal";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import { ACCOUNT_KIND_LABELS, type AccountKind } from "@/lib/enums";
import { deleteHolding } from "@/app/actions";
import type { PortfolioSummary, EnrichedHolding } from "@/lib/reporting/portfolio";

type SortKey =
  | "symbol"
  | "marketValue"
  | "unrealizedGainPct"
  | "dayChangePct"
  | "quantity";

export function HoldingsClient({
  summary,
  accounts,
}: {
  summary: PortfolioSummary;
  accounts: any[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<EnrichedHolding | null>(null);
  const [query, setQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState<string>("ALL");
  const [sortKey, setSortKey] = useState<SortKey>("marketValue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    let h = summary.holdings;
    if (query.trim()) {
      const q = query.toLowerCase();
      h = h.filter(
        (x) =>
          x.symbol.toLowerCase().includes(q) ||
          x.name.toLowerCase().includes(q) ||
          (x.sector ?? "").toLowerCase().includes(q)
      );
    }
    if (accountFilter !== "ALL") {
      h = h.filter((x) => x.accountId === accountFilter);
    }
    h = [...h].sort((a, b) => {
      const av = a[sortKey] as any;
      const bv = b[sortKey] as any;
      if (typeof av === "string") {
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return h;
  }, [summary.holdings, query, accountFilter, sortKey, sortDir]);

  const totalValue = filtered.reduce((a, b) => a + b.marketValue, 0);
  const totalCost = filtered.reduce((a, b) => a + b.costBasis, 0);
  const totalGain = totalValue - totalCost;

  const onSort = (k: SortKey) => {
    if (k === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir("desc");
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-ghost" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ticker, name, sector…"
              className="input pl-9 w-[300px]"
            />
          </div>
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            className="input w-[200px]"
          >
            <option value="ALL">All accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" /> Add Holding
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard label="Total Value" value={formatCurrency(totalValue)} />
        <SummaryCard label="Cost Basis" value={formatCurrency(totalCost)} />
        <SummaryCard
          label="Unrealized Gain"
          value={formatCurrency(totalGain, { sign: true })}
          positive={totalGain >= 0}
        />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-hairline">
                <Th onClick={() => onSort("symbol")} sortKey="symbol" current={sortKey} dir={sortDir}>
                  Position
                </Th>
                <Th align="right">Account</Th>
                <Th align="right" onClick={() => onSort("quantity")} sortKey="quantity" current={sortKey} dir={sortDir}>
                  Quantity
                </Th>
                <Th align="right">Avg Cost</Th>
                <Th align="right">Price</Th>
                <Th align="right" onClick={() => onSort("dayChangePct")} sortKey="dayChangePct" current={sortKey} dir={sortDir}>
                  Today
                </Th>
                <Th align="right" onClick={() => onSort("marketValue")} sortKey="marketValue" current={sortKey} dir={sortDir}>
                  Market Value
                </Th>
                <Th align="right" onClick={() => onSort("unrealizedGainPct")} sortKey="unrealizedGainPct" current={sortKey} dir={sortDir}>
                  Gain
                </Th>
                <Th align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((h) => (
                <tr
                  key={h.id}
                  className="group border-b border-hairline-soft transition hover:bg-canvas-raised/40"
                >
                  <td className="py-4 pl-6">
                    <Link href={`/assets/${encodeURIComponent(h.symbol)}`} className="block">
                      <div className="flex items-center gap-3">
                        <div className="font-mono text-[13px] font-medium text-ink group-hover:text-champagne">
                          {h.symbol}
                        </div>
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[9px] uppercase tracking-wider",
                            h.kind === "EQUITY" && "bg-canvas-elevated text-ink-muted",
                            h.kind === "CRYPTO" && "bg-champagne-700/20 text-champagne",
                            h.kind === "CASH" && "bg-canvas-elevated text-ink-muted"
                          )}
                        >
                          {h.kind}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-ink-faint">
                        {h.name}{h.sector ? ` · ${h.sector}` : ""}
                      </div>
                    </Link>
                  </td>
                  <td className="py-4 text-right text-[12px] text-ink-muted">
                    {ACCOUNT_KIND_LABELS[h.accountKind as AccountKind] ?? h.accountKind}
                    <div className="text-[10px] text-ink-ghost">{h.accountName}</div>
                  </td>
                  <td className="py-4 pr-2 text-right num text-[13px] text-ink">
                    {formatNumber(h.quantity, h.kind === "CRYPTO" ? 4 : 2)}
                  </td>
                  <td className="py-4 pr-2 text-right num text-[13px] text-ink-muted">
                    {formatCurrency(h.avgCost, { decimals: 2 })}
                  </td>
                  <td className="py-4 pr-2 text-right num text-[13px] text-ink">
                    {formatCurrency(h.currentPrice, { decimals: 2 })}
                  </td>
                  <td className="py-4 pr-2 text-right">
                    <Delta pct={h.dayChangePct} size="sm" />
                  </td>
                  <td className="py-4 pr-2 text-right num text-[14px] font-medium text-ink">
                    {formatCurrency(h.marketValue, { compact: true })}
                  </td>
                  <td className="py-4 pr-2 text-right">
                    <Delta value={h.unrealizedGain} pct={h.unrealizedGainPct} size="sm" />
                  </td>
                  <td className="py-4 pr-6 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        onClick={() => {
                          setEditing(h);
                          setOpen(true);
                        }}
                        className="rounded p-1.5 text-ink-ghost hover:bg-canvas-elevated hover:text-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm(`Delete ${h.symbol}?`)) {
                            await deleteHolding(h.id);
                            router.refresh();
                          }
                        }}
                        className="rounded p-1.5 text-ink-ghost hover:bg-canvas-elevated hover:text-loss"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-ink-muted">
                    No holdings match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <HoldingFormModal
        open={open}
        onOpenChange={setOpen}
        accounts={accounts}
        editing={editing}
      />
    </>
  );
}

function Th({
  children,
  align = "left",
  onClick,
  sortKey,
  current,
  dir,
}: {
  children: React.ReactNode;
  align?: "left" | "right";
  onClick?: () => void;
  sortKey?: SortKey;
  current?: SortKey;
  dir?: "asc" | "desc";
}) {
  const isActive = sortKey && current === sortKey;
  return (
    <th
      onClick={onClick}
      className={cn(
        "px-2 py-3 text-[10px] uppercase tracking-[0.12em] text-ink-ghost",
        align === "left" ? "text-left pl-6" : "text-right",
        onClick && "cursor-pointer select-none hover:text-ink-muted",
        isActive && "text-champagne"
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        {children}
        {onClick && <ArrowUpDown className="h-3 w-3 opacity-40" />}
      </span>
    </th>
  );
}

function SummaryCard({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas-raised/40 p-5">
      <div className="eyebrow mb-2">{label}</div>
      <div
        className={cn(
          "num font-display text-[28px] tracking-tight",
          positive === undefined ? "text-ink" : positive ? "text-gain" : "text-loss"
        )}
      >
        {value}
      </div>
    </div>
  );
}
