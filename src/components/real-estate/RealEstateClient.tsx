"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Plus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PropertyFormModal } from "./PropertyFormModal";
import { cn, formatCurrency } from "@/lib/utils";
import { OCCUPANCY_LABELS, PROPERTY_TYPE_LABELS, type OccupancyStatus, type PropertyType } from "@/lib/enums";
import { deleteProperty } from "@/app/actions";

export function RealEstateClient({
  portfolioId,
  properties,
}: {
  portfolioId: string;
  properties: any[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);

  const totalValue = properties.reduce((a, p) => a + p.marketValue, 0);
  const totalDebt = properties.reduce((a, p) => a + p.debtBalance, 0);
  const totalEquity = totalValue - totalDebt;
  const monthlyRent = properties.reduce((a, p) => a + p.monthlyRent, 0);

  return (
    <>
      <div className="mb-6 flex items-center justify-end">
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Property
        </button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Portfolio Value" value={formatCurrency(totalValue, { compact: true })} />
        <KpiCard label="Debt" value={formatCurrency(totalDebt, { compact: true })} />
        <KpiCard label="Equity" value={formatCurrency(totalEquity, { compact: true })} accent />
        <KpiCard label="Gross Monthly Rent" value={formatCurrency(monthlyRent)} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {properties.map((p) => {
          const equity = p.marketValue - p.debtBalance;
          const ltv = p.marketValue ? (p.debtBalance / p.marketValue) * 100 : 0;
          const annualRent = p.monthlyRent * 12;
          const grossYield = p.marketValue ? (annualRent / p.marketValue) * 100 : 0;
          return (
            <Card key={p.id} interactive className="relative">
              <Link href={`/properties/${p.id}`} className="block p-6">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 text-champagne" />
                      <span className="eyebrow">{PROPERTY_TYPE_LABELS[p.type as PropertyType]}</span>
                    </div>
                    <h3 className="mt-1 font-display text-[24px] tracking-tight text-ink">
                      {p.name}
                    </h3>
                    <div className="mt-0.5 text-[11px] text-ink-faint">
                      {p.address}, {p.city}, {p.state}
                    </div>
                  </div>
                  <OccupancyBadge status={p.occupancy} />
                </div>

                <div className="mb-4">
                  <div className="eyebrow mb-1">Equity</div>
                  <div className="font-display num text-[32px] text-ink">
                    {formatCurrency(equity, { compact: true })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-hairline-soft pt-4">
                  <Mini label="Market Value" value={formatCurrency(p.marketValue, { compact: true })} />
                  <Mini label="Debt" value={formatCurrency(p.debtBalance, { compact: true })} />
                  <Mini label="Monthly Rent" value={formatCurrency(p.monthlyRent)} />
                  <Mini label="Gross Yield" value={`${grossYield.toFixed(2)}%`} />
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-[10px] uppercase tracking-wider text-ink-ghost">
                    <span>LTV</span>
                    <span className="num">{ltv.toFixed(0)}%</span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-canvas-elevated">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-champagne-400 to-champagne-600"
                      style={{ width: `${Math.min(ltv, 100)}%` }}
                    />
                  </div>
                </div>
              </Link>
              <div className="absolute right-3 top-3 flex gap-1">
                <button
                  className="rounded-md bg-canvas-elevated/70 p-1.5 text-ink-ghost backdrop-blur transition hover:text-ink"
                  onClick={(e) => {
                    e.preventDefault();
                    setEditing(p);
                    setOpen(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  className="rounded-md bg-canvas-elevated/70 p-1.5 text-ink-ghost backdrop-blur transition hover:text-loss"
                  onClick={(e) => {
                    e.preventDefault();
                    if (confirm(`Delete ${p.name}?`)) deleteProperty(p.id);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <PropertyFormModal
        open={open}
        onOpenChange={setOpen}
        portfolioId={portfolioId}
        editing={editing}
      />
    </>
  );
}

function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas-raised/40 p-5">
      <div className="eyebrow mb-2">{label}</div>
      <div
        className={cn(
          "font-display num text-[26px] tracking-tight",
          accent ? "text-champagne" : "text-ink"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="eyebrow mb-0.5 text-[9px]">{label}</div>
      <div className="num text-[13px] font-medium text-ink">{value}</div>
    </div>
  );
}

function OccupancyBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    OCCUPIED: "border-gain/30 bg-gain/10 text-gain",
    VACANT: "border-loss/30 bg-loss/10 text-loss",
    PARTIAL: "border-champagne/30 bg-champagne/10 text-champagne",
    RENOVATION: "border-hairline-strong bg-canvas-elevated text-ink-muted",
  };
  return (
    <span
      className={cn(
        "rounded-full border px-2.5 py-0.5 text-[9px] uppercase tracking-wider",
        styles[status] ?? "border-hairline-strong text-ink-muted"
      )}
    >
      {OCCUPANCY_LABELS[status as OccupancyStatus] ?? status}
    </span>
  );
}
