import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Database, KeyRound, LineChart, Newspaper, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const hasAnthropicKey = !!process.env.ANTHROPIC_API_KEY;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="System"
        title="Settings"
        subtitle="Data providers, API keys, and integration status."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            eyebrow="Persistence"
            title={
              <span className="inline-flex items-center gap-2">
                <Database className="h-4 w-4 text-champagne" /> Database
              </span>
            }
          />
          <CardBody>
            <Row label="Engine" value="SQLite via Prisma" status="ok" />
            <Row label="File" value="prisma/dev.db" status="ok" />
            <Row label="Migrations" value="Schema synced" status="ok" />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            eyebrow="Market Data"
            title={
              <span className="inline-flex items-center gap-2">
                <LineChart className="h-4 w-4 text-champagne" /> Quote Providers
              </span>
            }
          />
          <CardBody>
            <Row label="Equities" value="Yahoo Finance (free, fallback to seed)" status="ok" />
            <Row label="Crypto" value="CoinGecko (free, fallback to seed)" status="ok" />
            <Row label="Charts" value="TradingView Advanced Chart widget" status="ok" />
            <Row label="Refresh cadence" value="60s cache" status="ok" />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            eyebrow="News"
            title={
              <span className="inline-flex items-center gap-2">
                <Newspaper className="h-4 w-4 text-champagne" /> Headline Source
              </span>
            }
          />
          <CardBody>
            <Row label="Source" value="Yahoo Finance Search API" status="ok" />
            <Row label="Fallback" value="Curated mock headlines" status="ok" />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            eyebrow="AI Research"
            title={
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-champagne" /> Claude Deep Dive
              </span>
            }
          />
          <CardBody>
            <Row
              label="API Key"
              value={hasAnthropicKey ? "Configured" : "Not set — using mock briefs"}
              status={hasAnthropicKey ? "ok" : "warn"}
            />
            <Row label="Model" value="claude-opus-4-6" status="ok" />
            <div className="mt-4 rounded-lg border border-hairline bg-canvas-raised/40 p-4">
              <div className="eyebrow mb-2">
                <KeyRound className="mr-1 inline h-3 w-3" /> How to enable
              </div>
              <div className="text-[12px] text-ink-muted">
                Add <code className="rounded bg-canvas-elevated px-1.5 py-0.5 font-mono text-[11px] text-champagne">ANTHROPIC_API_KEY=…</code> to a{" "}
                <code className="rounded bg-canvas-elevated px-1.5 py-0.5 font-mono text-[11px]">.env.local</code> file in the project root and restart the dev server.
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader eyebrow="Architecture" title="Provider abstraction" />
        <CardBody>
          <p className="text-[13px] leading-relaxed text-ink-muted">
            All market data, news, and AI research flows through the{" "}
            <code className="rounded bg-canvas-elevated px-1.5 py-0.5 font-mono text-[11px] text-champagne">src/lib/providers/</code> layer.
            Each provider has a typed interface and graceful fallbacks. Swap out Yahoo for Polygon, CoinGecko for CoinMarketCap, or
            point to TradingView's licensed Charting Library by updating only the provider implementations — no UI code changes
            required.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: "ok" | "warn" | "error";
}) {
  const dot =
    status === "ok"
      ? "bg-gain shadow-[0_0_8px_rgba(95,185,143,0.6)]"
      : status === "warn"
        ? "bg-champagne shadow-[0_0_8px_rgba(201,169,110,0.6)]"
        : "bg-loss shadow-[0_0_8px_rgba(226,125,96,0.6)]";
  return (
    <div className="flex items-center justify-between border-b border-hairline-soft py-3 last:border-0">
      <div className="text-[12px] text-ink-muted">{label}</div>
      <div className="flex items-center gap-2">
        <span className="text-[12px] text-ink">{value}</span>
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      </div>
    </div>
  );
}
