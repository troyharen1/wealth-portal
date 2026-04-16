import { prisma } from "@/lib/prisma";

export interface Quote {
  symbol: string;
  kind: "EQUITY" | "CRYPTO";
  price: number;
  previousClose: number;
  changePct: number;
  source: string;
  updatedAt: Date;
}

const SEEDED_FALLBACKS: Record<string, { price: number; prev: number; kind: "EQUITY" | "CRYPTO" }> = {
  AAPL: { price: 232.14, prev: 229.87, kind: "EQUITY" },
  MSFT: { price: 438.92, prev: 434.01, kind: "EQUITY" },
  NVDA: { price: 146.67, prev: 142.89, kind: "EQUITY" },
  GOOGL: { price: 174.23, prev: 175.88, kind: "EQUITY" },
  AMZN: { price: 209.45, prev: 206.12, kind: "EQUITY" },
  META: { price: 589.22, prev: 581.77, kind: "EQUITY" },
  TSLA: { price: 341.18, prev: 355.12, kind: "EQUITY" },
  BRK_B: { price: 478.55, prev: 476.1, kind: "EQUITY" },
  JPM: { price: 243.88, prev: 241.22, kind: "EQUITY" },
  V: { price: 310.12, prev: 308.54, kind: "EQUITY" },
  COST: { price: 965.4, prev: 958.9, kind: "EQUITY" },
  UNH: { price: 589.01, prev: 583.45, kind: "EQUITY" },
  LLY: { price: 812.33, prev: 803.12, kind: "EQUITY" },
  AVGO: { price: 178.92, prev: 176.2, kind: "EQUITY" },
  VOO: { price: 548.22, prev: 545.88, kind: "EQUITY" },
  VTI: { price: 295.77, prev: 294.22, kind: "EQUITY" },
  QQQ: { price: 520.44, prev: 516.9, kind: "EQUITY" },
  BTC: { price: 97842.5, prev: 96120.2, kind: "CRYPTO" },
  ETH: { price: 3421.88, prev: 3389.45, kind: "CRYPTO" },
  SOL: { price: 218.42, prev: 213.88, kind: "CRYPTO" },
  LINK: { price: 22.47, prev: 22.03, kind: "CRYPTO" },
  ADA: { price: 1.08, prev: 1.06, kind: "CRYPTO" },
};

const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
  LINK: "chainlink",
  ADA: "cardano",
  DOGE: "dogecoin",
  MATIC: "matic-network",
  DOT: "polkadot",
  AVAX: "avalanche-2",
  ATOM: "cosmos",
};

async function fetchYahooEquity(symbol: string): Promise<Quote | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbol)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125 Safari/537.36",
      },
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const q = json?.quoteResponse?.result?.[0];
    if (!q) return null;
    const price = q.regularMarketPrice ?? q.postMarketPrice;
    const prev = q.regularMarketPreviousClose ?? price;
    if (typeof price !== "number") return null;
    return {
      symbol,
      kind: "EQUITY",
      price,
      previousClose: prev,
      changePct: prev ? ((price - prev) / prev) * 100 : 0,
      source: "yahoo",
      updatedAt: new Date(),
    };
  } catch {
    return null;
  }
}

async function fetchCoingeckoCrypto(symbol: string): Promise<Quote | null> {
  try {
    const id = COINGECKO_IDS[symbol.toUpperCase()];
    if (!id) return null;
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd&include_24hr_change=true`;
    const res = await fetch(url, { next: { revalidate: 30 } });
    if (!res.ok) return null;
    const json = await res.json();
    const entry = json[id];
    if (!entry) return null;
    const price = entry.usd;
    const changePct = entry.usd_24h_change ?? 0;
    const prev = price / (1 + changePct / 100);
    return {
      symbol: symbol.toUpperCase(),
      kind: "CRYPTO",
      price,
      previousClose: prev,
      changePct,
      source: "coingecko",
      updatedAt: new Date(),
    };
  } catch {
    return null;
  }
}

function fallbackQuote(symbol: string): Quote | null {
  const key = symbol.toUpperCase().replace(".", "_");
  const s = SEEDED_FALLBACKS[key];
  if (!s) return null;
  // Add tiny jitter so the UI feels alive across refreshes
  const jitter = (Math.random() - 0.5) * 0.004;
  const price = s.price * (1 + jitter);
  return {
    symbol: symbol.toUpperCase(),
    kind: s.kind,
    price,
    previousClose: s.prev,
    changePct: ((price - s.prev) / s.prev) * 100,
    source: "seed",
    updatedAt: new Date(),
  };
}

export async function getQuote(
  symbol: string,
  kind: "EQUITY" | "CRYPTO"
): Promise<Quote> {
  // Try cache first (1 min freshness)
  try {
    const cached = await prisma.priceCache.findUnique({ where: { symbol } });
    if (cached && Date.now() - cached.updatedAt.getTime() < 60_000) {
      return {
        symbol: cached.symbol,
        kind: cached.kind as "EQUITY" | "CRYPTO",
        price: cached.price,
        previousClose: cached.previousClose,
        changePct: cached.changePct,
        source: cached.source,
        updatedAt: cached.updatedAt,
      };
    }
  } catch {}

  let fresh: Quote | null = null;
  if (kind === "CRYPTO") {
    fresh = await fetchCoingeckoCrypto(symbol);
  } else {
    fresh = await fetchYahooEquity(symbol);
  }
  if (!fresh) fresh = fallbackQuote(symbol);
  if (!fresh) {
    return {
      symbol,
      kind,
      price: 0,
      previousClose: 0,
      changePct: 0,
      source: "none",
      updatedAt: new Date(),
    };
  }

  try {
    await prisma.priceCache.upsert({
      where: { symbol: fresh.symbol },
      update: {
        kind: fresh.kind,
        price: fresh.price,
        previousClose: fresh.previousClose,
        changePct: fresh.changePct,
        source: fresh.source,
      },
      create: {
        symbol: fresh.symbol,
        kind: fresh.kind,
        price: fresh.price,
        previousClose: fresh.previousClose,
        changePct: fresh.changePct,
        source: fresh.source,
      },
    });
  } catch {}

  return fresh;
}

export async function getQuotes(
  items: { symbol: string; kind: "EQUITY" | "CRYPTO" }[]
): Promise<Record<string, Quote>> {
  const results = await Promise.all(items.map((i) => getQuote(i.symbol, i.kind)));
  const out: Record<string, Quote> = {};
  results.forEach((q) => (out[q.symbol] = q));
  return out;
}
