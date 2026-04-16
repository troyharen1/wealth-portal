"use client";

import { useState, useTransition, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { saveProperty } from "@/app/actions";
import {
  OCCUPANCY_LABELS,
  OCCUPANCY_STATUS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABELS,
} from "@/lib/enums";

export function PropertyFormModal({
  open,
  onOpenChange,
  portfolioId,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  portfolioId: string;
  editing: any | null;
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
      portfolioId,
      name: fd.get("name") as string,
      address: fd.get("address") as string,
      city: fd.get("city") as string,
      state: fd.get("state") as string,
      zip: fd.get("zip") as string,
      type: fd.get("type") as string,
      marketValue: fd.get("marketValue") as string,
      debtBalance: fd.get("debtBalance") as string,
      monthlyRent: fd.get("monthlyRent") as string,
      occupancy: fd.get("occupancy") as string,
      notes: fd.get("notes") as string,
    };
    startTransition(async () => {
      try {
        await saveProperty(payload);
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
      title={editing ? `Edit ${editing.name}` : "Add Property"}
      description="Real estate held inside the family trust"
      size="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Name">
            <input name="name" defaultValue={editing?.name} required className="input" />
          </Field>
          <Field label="Type">
            <select name="type" defaultValue={editing?.type ?? "SINGLE_FAMILY"} className="input">
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {PROPERTY_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Address">
          <input name="address" defaultValue={editing?.address} required className="input" />
        </Field>
        <div className="grid grid-cols-3 gap-4">
          <Field label="City">
            <input name="city" defaultValue={editing?.city ?? ""} className="input" />
          </Field>
          <Field label="State">
            <input name="state" defaultValue={editing?.state ?? ""} className="input" />
          </Field>
          <Field label="Zip">
            <input name="zip" defaultValue={editing?.zip ?? ""} className="input" />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Field label="Market Value">
            <input
              name="marketValue"
              type="number"
              step="any"
              defaultValue={editing?.marketValue}
              required
              className="input num"
            />
          </Field>
          <Field label="Debt Balance">
            <input
              name="debtBalance"
              type="number"
              step="any"
              defaultValue={editing?.debtBalance ?? 0}
              className="input num"
            />
          </Field>
          <Field label="Monthly Rent">
            <input
              name="monthlyRent"
              type="number"
              step="any"
              defaultValue={editing?.monthlyRent ?? 0}
              className="input num"
            />
          </Field>
        </div>
        <Field label="Occupancy">
          <select
            name="occupancy"
            defaultValue={editing?.occupancy ?? "OCCUPIED"}
            className="input"
          >
            {OCCUPANCY_STATUS.map((s) => (
              <option key={s} value={s}>
                {OCCUPANCY_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Notes">
          <textarea
            name="notes"
            defaultValue={editing?.notes ?? ""}
            rows={3}
            className="input resize-none"
          />
        </Field>
        {error && <div className="rounded-md bg-loss/10 px-3 py-2 text-[12px] text-loss">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => onOpenChange(false)} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "Saving…" : editing ? "Save changes" : "Add property"}
          </button>
        </div>
      </form>
    </Modal>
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
