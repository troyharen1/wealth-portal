"use client";

import { useState, useTransition, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { saveIncomeStatement } from "@/app/actions";
import { LINE_CATEGORIES, type LineCategory } from "@/lib/enums";

interface Line {
  category: LineCategory;
  subcategory: string;
  label: string;
  amount: number;
}

const DEFAULT_INCOME_CATS = ["Rent", "Other"];
const DEFAULT_EXPENSE_CATS = [
  "Property Management",
  "Maintenance",
  "Insurance",
  "Taxes",
  "HOA",
  "Utilities",
  "Repairs",
  "Debt Service",
];

export function IncomeStatementModal({
  open,
  onOpenChange,
  properties,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  properties: any[];
  editing: any | null;
}) {
  const initial: Line[] = editing
    ? editing.lines.map((l: any) => ({
        category: l.category,
        subcategory: l.subcategory,
        label: l.label,
        amount: l.amount,
      }))
    : [
        { category: "INCOME", subcategory: "Rent", label: "Base Rent", amount: 0 },
        { category: "EXPENSE", subcategory: "Property Management", label: "Mgmt Fee", amount: 0 },
        { category: "EXPENSE", subcategory: "Maintenance", label: "Routine Maintenance", amount: 0 },
      ];
  const [lines, setLines] = useState<Line[]>(initial);
  const [propertyId, setPropertyId] = useState(editing?.propertyId ?? properties[0]?.id ?? "");
  const [periodStart, setPeriodStart] = useState(
    editing ? new Date(editing.periodStart).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [periodEnd, setPeriodEnd] = useState(
    editing ? new Date(editing.periodEnd).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const totalIncome = lines.filter((l) => l.category === "INCOME").reduce((a, b) => a + b.amount, 0);
  const totalExpense = lines.filter((l) => l.category === "EXPENSE").reduce((a, b) => a + b.amount, 0);

  function updateLine(i: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }
  function addLine(category: LineCategory) {
    setLines((p) => [
      ...p,
      {
        category,
        subcategory: category === "INCOME" ? DEFAULT_INCOME_CATS[0] : DEFAULT_EXPENSE_CATS[0],
        label: "",
        amount: 0,
      },
    ]);
  }
  function removeLine(i: number) {
    setLines((p) => p.filter((_, idx) => idx !== i));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await saveIncomeStatement({
          id: editing?.id,
          propertyId,
          periodStart,
          periodEnd,
          lines,
        });
        onOpenChange(false);
        router.refresh();
      } catch (err: any) {
        setError(err?.message ?? "Failed to save");
      }
    });
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit income statement" : "Add income statement"}
      description="Property-level rental income and operating expenses"
      size="xl"
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid grid-cols-3 gap-4">
          <Field label="Property">
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="input">
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Period start">
            <input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} className="input" />
          </Field>
          <Field label="Period end">
            <input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} className="input" />
          </Field>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="eyebrow">Income</div>
            <button type="button" onClick={() => addLine("INCOME")} className="text-[11px] text-champagne hover:text-champagne-300">
              + Add line
            </button>
          </div>
          <div className="space-y-2">
            {lines
              .map((l, i) => ({ l, i }))
              .filter(({ l }) => l.category === "INCOME")
              .map(({ l, i }) => (
                <LineRow
                  key={i}
                  line={l}
                  index={i}
                  cats={DEFAULT_INCOME_CATS}
                  update={updateLine}
                  remove={removeLine}
                />
              ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="eyebrow">Expenses</div>
            <button type="button" onClick={() => addLine("EXPENSE")} className="text-[11px] text-champagne hover:text-champagne-300">
              + Add line
            </button>
          </div>
          <div className="space-y-2">
            {lines
              .map((l, i) => ({ l, i }))
              .filter(({ l }) => l.category === "EXPENSE")
              .map(({ l, i }) => (
                <LineRow
                  key={i}
                  line={l}
                  index={i}
                  cats={DEFAULT_EXPENSE_CATS}
                  update={updateLine}
                  remove={removeLine}
                />
              ))}
          </div>
        </div>

        <div className="rounded-lg border border-hairline bg-canvas-raised/60 p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="eyebrow mb-1">Income</div>
              <div className="num text-[18px] font-medium text-gain">${totalIncome.toLocaleString()}</div>
            </div>
            <div>
              <div className="eyebrow mb-1">Expenses</div>
              <div className="num text-[18px] font-medium text-loss">${totalExpense.toLocaleString()}</div>
            </div>
            <div>
              <div className="eyebrow mb-1">Net</div>
              <div className="num text-[18px] font-medium text-ink">${(totalIncome - totalExpense).toLocaleString()}</div>
            </div>
          </div>
        </div>

        {error && <div className="rounded-md bg-loss/10 px-3 py-2 text-[12px] text-loss">{error}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => onOpenChange(false)} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "Saving…" : "Save statement"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function LineRow({
  line,
  index,
  cats,
  update,
  remove,
}: {
  line: Line;
  index: number;
  cats: string[];
  update: (i: number, patch: Partial<Line>) => void;
  remove: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-[1fr_1.5fr_120px_36px] gap-2">
      <select value={line.subcategory} onChange={(e) => update(index, { subcategory: e.target.value })} className="input">
        {cats.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <input
        value={line.label}
        onChange={(e) => update(index, { label: e.target.value })}
        placeholder="Description"
        className="input"
      />
      <input
        type="number"
        step="any"
        value={line.amount}
        onChange={(e) => update(index, { amount: Number(e.target.value) })}
        className="input num text-right"
      />
      <button type="button" onClick={() => remove(index)} className="btn btn-ghost justify-center px-2">
        <Trash2 className="h-3.5 w-3.5 text-ink-ghost" />
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="eyebrow mb-1.5">{label}</div>
      {children}
    </label>
  );
}
