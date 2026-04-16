"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { importIncomeStatementsCsv } from "@/app/actions";

const SAMPLE = `period_start,period_end,property,category,subcategory,label,amount
2026-04-01,2026-04-30,Birchwood Duplex,INCOME,Rent,Base Rent,4800
2026-04-01,2026-04-30,Birchwood Duplex,EXPENSE,Property Management,Mgmt Fee,384
2026-04-01,2026-04-30,Birchwood Duplex,EXPENSE,Maintenance,HVAC service,275
2026-04-01,2026-04-30,Birchwood Duplex,EXPENSE,Insurance,Property Insurance,182
2026-04-01,2026-04-30,Birchwood Duplex,EXPENSE,Taxes,Property Tax,781
2026-04-01,2026-04-30,Birchwood Duplex,EXPENSE,Debt Service,Mortgage Interest,1560
2026-04-01,2026-04-30,Birchwood Duplex,EXPENSE,Debt Service,Mortgage Principal,520`;

export function CsvImportModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [csv, setCsv] = useState("");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function onFile(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setCsv(String(e.target?.result ?? ""));
    reader.readAsText(file);
  }

  function onImport() {
    setError(null);
    setResult(null);
    startTransition(async () => {
      try {
        const r = await importIncomeStatementsCsv(csv);
        setResult(`Imported ${r.imported} statement${r.imported === 1 ? "" : "s"}.`);
        router.refresh();
      } catch (err: any) {
        setError(err?.message ?? "Failed to import");
      }
    });
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Import income statements"
      description="Paste CSV or upload a file. Property names must match existing properties."
      size="xl"
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-hairline bg-canvas-raised/40 p-4">
          <div className="eyebrow mb-2">Required columns</div>
          <div className="font-mono text-[11px] text-ink-muted">
            period_start, period_end, property, category, subcategory, label, amount
          </div>
          <button
            onClick={() => setCsv(SAMPLE)}
            className="mt-2 text-[11px] text-champagne hover:text-champagne-300"
          >
            Load sample data →
          </button>
        </div>

        <label className="block">
          <div className="eyebrow mb-1.5">Upload CSV file</div>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            className="text-[12px] text-ink-muted file:mr-3 file:rounded-md file:border-0 file:bg-canvas-elevated file:px-3 file:py-2 file:text-[12px] file:text-ink hover:file:bg-canvas-raised"
          />
        </label>

        <label className="block">
          <div className="eyebrow mb-1.5">Or paste CSV</div>
          <textarea
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            rows={10}
            placeholder="Paste CSV content here…"
            className="input font-mono resize-none text-[11px]"
          />
        </label>

        {result && <div className="rounded-md bg-gain/10 px-3 py-2 text-[12px] text-gain">{result}</div>}
        {error && <div className="rounded-md bg-loss/10 px-3 py-2 text-[12px] text-loss">{error}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={() => onOpenChange(false)} className="btn btn-ghost">
            Close
          </button>
          <button onClick={onImport} disabled={pending || !csv.trim()} className="btn btn-primary">
            {pending ? "Importing…" : "Import"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
