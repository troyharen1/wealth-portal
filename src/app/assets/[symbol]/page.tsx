import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getActivePortfolio } from "@/lib/portfolio-context";
import { getQuote } from "@/lib/providers/quotes";
import { getNews } from "@/lib/providers/news";
import { getResearchBrief } from "@/lib/providers/research";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Delta } from "@/components/ui/Delta";
import { TradingViewAdvancedChart } from "@/components/charts/TradingViewWidget";
import { formatCurrency, formatDate, formatNumber, formatPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

// Common ETFs that trade on AMEX (NYSE Arca) rather than NASDAQ.
const AMEX_SYMBOLS = new Set([
  "VOO", "VTI", "VTV", "VUG", "VEA", "VWO", "VYM", "VIG", "VNQ", "BND",
  "SPY", "IVV", "QQQ", "DIA", "IWM", "EFA", "EEM", "AGG", "GLD", "SLV",
  "XLF", "XLK", "XLE", "XLV", "XLY", "XLI", "XLP", "XLU", "XLB", "XLRE",
  "SCHD", "SCHB", "SCHX", "ARKK", "ARKG", "TLT", "HYG", "LQD", "JNK",
]);
const NYSE_SYMBOLS = new Set([
  "JPM", "BAC", "WFC", "GS", "MS", "C", "V", "MA", "DIS", "KO", "PEP",
  "WMT", "HD", "MCD", "NKE", "PG", "JNJ", "PFE", "MRK", "UNH", "XOM",
  "CVX", "T", "VZ", "IBM", "GE", "F", "BA", "CAT", "MMM",
]);

function tradingViewSymbol(symbol: string, kind: string) {
  if (kind === "CRYPTO") return `BINANCE:${symbol}USDT`;
  if (AMEX_SYMBOLS.has(symbol)) return `AMEX:${symbol}`;
  if (NYSE_SYMBOLS.has(symbol)) return `NYSE:${symbol}`;
  return `NASDAQ:${symbol}`;
}

export default async function AssetDetailPage({
  params,
}: {
  params: { symbol: string };
}) {
  const symbol = decodeURIComponent(params.symbol).toUpperCase();
  const active = getActivePortfolio();

  const holdings = await prisma.holding.findMany({
    where: {
      symbol,
      account: { portfolio: { kind: active } },
    },
    include: { account: true },
  });
  if (holdings.length === 0) notFound();

  const first = holdings[0];
  const kind = first.kind as "EQUITY" | "CRYPTO" | "CASH";
  if (kind === "CASH") notFound();

  const quote = await getQuote(symbol, kind as "EQUITY" | "CRYPTO");
  const news = await getNews(symbol);
  const research = await getResearchBrief(symbol, first.name, kind as "EQUITY" | "CRYPTO", news);

  const totalQty = holdings.reduce((a, h) => a + h.quantity, 0);
  const totalCost = holdings.reduce((a, h) => a + h.quantity * h.avgCost, 0);
  const marketValue = totalQty * quote.price;
  const gain = marketValue - totalCost;
  const gainPct = totalCost > 0 ? (gain / totalCost) * 100 : 0;
  const dayChangeAbs = (quote.price - quote.previousClose) * totalQty;
  const tvSymbol = tradingViewSymbol(symbol, kind);

  return (
    <div className="space-y-8 animate-fade-up">
      <Link
        href="/holdings"
        className="inline-flex items-center gap-2 text-[12px] uppercase tracking-wider text-ink-ghost hover:text-ink-muted"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to holdings
      </Link>

      {/* HERO */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl border border-hairline bg-canvas-raised/40 p-8">
          <div className="absolute -right-12 -top-20 h-[280px] w-[280px] rounded-full bg-champagne-400/[0.06] blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="eyebrow">{kind === "CRYPTO" ? "Cryptocurrency" : first.sector ?? "Equity"}</span>
              <span className="pill">
                <span className="pulse-dot" /> {quote.source}
              </span>
            </div>
            <h1 className="mt-3 font-mono text-[44px] font-medium tracking-tight text-ink">
              {symbol}
            </h1>
            <div className="mt-1 text-[14px] text-ink-muted">{first.name}</div>

            <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-2">
              <div>
                <div className="eyebrow mb-1">Last Price</div>
                <div className="num font-display text-display-md text-ink">
                  {formatCurrency(quote.price, { decimals: 2 })}
                </div>
              </div>
              <Delta pct={quote.changePct} size="lg" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Stat label="Position Value" value={formatCurrency(marketValue, { compact: true })} />
          <Stat label="Quantity" value={formatNumber(totalQty, kind === "CRYPTO" ? 4 : 2)} />
          <Stat label="Avg Cost" value={formatCurrency(totalCost / (totalQty || 1), { decimals: 2 })} />
          <Stat label="Today P/L" value={formatCurrency(dayChangeAbs, { sign: true })} accent={dayChangeAbs >= 0 ? "gain" : "loss"} />
          <div className="col-span-2 rounded-xl border border-hairline bg-canvas-raised/40 p-5">
            <div className="eyebrow mb-2">Unrealized Gain</div>
            <div className="flex items-center justify-between">
              <div className={`num font-display text-[26px] ${gain >= 0 ? "text-gain" : "text-loss"}`}>
                {formatCurrency(gain, { sign: true })}
              </div>
              <Delta pct={gainPct} size="md" />
            </div>
          </div>
        </div>
      </section>

      {/* TRADINGVIEW CHART */}
      <Card>
        <CardHeader
          eyebrow="Powered by TradingView"
          title="Price chart"
          action={
            <a
              href={`https://www.tradingview.com/symbols/${tvSymbol.replace(":", "-")}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-champagne hover:text-champagne-300"
            >
              Open in TradingView <ExternalLink className="h-3 w-3" />
            </a>
          }
        />
        <CardBody>
          <TradingViewAdvancedChart symbol={tvSymbol} height={460} />
        </CardBody>
      </Card>

      {/* RESEARCH BRIEF */}
      <Card>
        <CardHeader
          eyebrow="Deep Research"
          title={
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-champagne" />
              Bull / Bear Brief
              <span className="pill ml-1">{research.source}</span>
            </span>
          }
        />
        <CardBody>
          <p className="mb-6 text-[14px] leading-relaxed text-ink">
            {research.narrative}
          </p>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <BulletBox title="Bull Case" items={research.bullCase} accent="gain" />
            <BulletBox title="Bear Case" items={research.bearCase} accent="loss" />
            <BulletBox title="Catalysts" items={research.catalysts} accent="champagne" />
            <BulletBox title="Key Risks" items={research.risks} accent="muted" />
          </div>
        </CardBody>
      </Card>

      {/* NEWS */}
      <Card>
        <CardHeader
          eyebrow="News Feed"
          title="Recent headlines"
          action={<span className="text-[11px] text-ink-ghost">{news.length} stories</span>}
        />
        <CardBody className="px-0 pb-0">
          <ul className="divide-y divide-hairline-soft">
            {news.map((n, i) => (
              <li key={i} className="px-6 py-4 transition hover:bg-canvas-raised/40">
                <a
                  href={n.url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <div className="text-[14px] font-medium text-ink hover:text-champagne">
                    {n.headline}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-ink-faint">
                    {n.source && <span>{n.source}</span>}
                    <span>·</span>
                    <span>{formatDate(n.publishedAt, "long")}</span>
                    {n.sentiment && (
                      <span
                        className={`pill ${n.sentiment === "bullish" ? "text-gain" : n.sentiment === "bearish" ? "text-loss" : ""}`}
                      >
                        {n.sentiment}
                      </span>
                    )}
                  </div>
                  {n.summary && (
                    <p className="mt-2 text-[12px] text-ink-muted">{n.summary}</p>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "gain" | "loss";
}) {
  return (
    <div className="rounded-xl border border-hairline bg-canvas-raised/40 p-5">
      <div className="eyebrow mb-1.5">{label}</div>
      <div
        className={`num font-display text-[20px] tracking-tight ${
          accent === "gain" ? "text-gain" : accent === "loss" ? "text-loss" : "text-ink"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function BulletBox({
  title,
  items,
  accent,
}: {
  title: string;
  items: string[];
  accent: "gain" | "loss" | "champagne" | "muted";
}) {
  const colors = {
    gain: "border-gain/20 bg-gain/[0.04]",
    loss: "border-loss/20 bg-loss/[0.04]",
    champagne: "border-champagne/20 bg-champagne/[0.04]",
    muted: "border-hairline bg-canvas-raised/40",
  };
  const dotColors = {
    gain: "bg-gain",
    loss: "bg-loss",
    champagne: "bg-champagne",
    muted: "bg-ink-ghost",
  };
  return (
    <div className={`rounded-xl border p-5 ${colors[accent]}`}>
      <div className="eyebrow mb-3">{title}</div>
      <ul className="space-y-2.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3 text-[12.5px] leading-relaxed text-ink">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dotColors[accent]}`} />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
