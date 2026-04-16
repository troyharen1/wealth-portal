"use client";

import { useState, useTransition, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { saveHolding } from "@/app/actions";
import { HOLDING_KINDS } from "@/lib/enums";
import type { EnrichedHolding } from "@/lib/reporting/portfolio";

export function HoldingFormModal({
  open,
  onOpenChange,
  accounts,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  accounts: any[];
  editing: EnrichedHolding | null;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      id: editing?.id,
      accountId: fd.get("accountId") as string,
      kind: fd.get("kind") as string,
      symbol: fd.get("symbol") as string,
      name: fd.get("name") as string,
      quantity: fd.get("quantity") as string,
      avgCost: fd.get("avgCost") as string,
      sector: fd.get("sector") as string,
      tags: fd.get("tags") as string,
      notes: fd.get("notes") as string,
    };
    startTransition(async () => {
      try {
        await saveHolding(payload);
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
      title={editing ? `Edit ${editing.symbol}` : "Add Holding"}
      description={editing ? "Update position details" : "Add a new position to your portfolio"}
      size="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Account">
            <select name="accountId" defaultValue={editing?.accountId} required className="input">
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Type">
            <select name="kind" defaultValue={editing?.kind ?? "EQUITY"} required className="input">
              {HOLDING_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Symbol / Ticker">
            <input
              name="symbol"
              defaultValue={editing?.symbol}
              required
              placeholder="AAPL"
              className="input font-mono uppercase"
            />
          </Field>
          <Field label="Name">
            <input
              name="name"
              defaultValue={editing?.name}
              required
              placeholder="Apple Inc."
              className="input"
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Quantity">
            <input
              name="quantity"
              type="number"
              step="any"
              defaultValue={editing?.quantity}
              required
              className="input num"
            />
          </Field>
          <Field label="Avg Cost Basis">
            <input
              name="avgCost"
              type="number"
              step="any"
              defaultValue={editing?.avgCost}
              required
              className="input num"
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Sector (optional)">
            <input
              name="sector"
              defaultValue={editing?.sector ?? ""}
              placeholder="Technology"
              className="input"
            />
          </Field>
          <Field label="Tags (optional)">
            <input name="tags" placeholder="long, dividend, core" className="input" />
          </Field>
        </div>
        <Field label="Notes">
          <textarea
            name="notes"
            defaultValue={editing?.notes ?? ""}
            rows={3}
            placeholder="Thesis, conviction, target price…"
            className="input resize-none"
          />
        </Field>
        {error && <div className="rounded-md bg-loss/10 px-3 py-2 text-[12px] text-loss">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="btn btn-ghost"
          >
            Cancel
          </button>
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "Saving…" : editing ? "Save changes" : "Add holding"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="eyebrow mb-1.5">{label}</div>
      {children}
    </label>
  );
}
