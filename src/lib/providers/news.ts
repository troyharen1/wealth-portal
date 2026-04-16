import { prisma } from "@/lib/prisma";

export interface NewsItem {
  headline: string;
  url?: string | null;
  source?: string | null;
  summary?: string | null;
  sentiment?: string | null;
  publishedAt: Date;
}

const MOCK_HEADLINES: Record<string, NewsItem[]> = {
  AAPL: [
    {
      headline: "Apple reportedly accelerating AI roadmap ahead of WWDC",
      source: "Bloomberg",
      summary:
        "Multiple reports point to a broader on-device AI push, with expanded Apple Intelligence features and new LLM partnerships.",
      sentiment: "bullish",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    },
    {
      headline: "Services revenue hits new high as iPhone cycle stabilizes",
      source: "Reuters",
      summary:
        "Analyst consensus shifts upward after strong App Store and subscription trends emerged in Q2 channel data.",
      sentiment: "bullish",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
    },
    {
      headline: "China demand remains the swing factor for 2H guidance",
      source: "WSJ",
      summary:
        "Mixed signals from channel checks highlight continued pressure in greater China despite global resilience.",
      sentiment: "neutral",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 22),
    },
  ],
  NVDA: [
    {
      headline: "Hyperscaler capex guidance extends Nvidia's runway into 2027",
      source: "FT",
      summary:
        "Updated cloud capex outlooks from the four largest hyperscalers imply continued demand for Blackwell and successor chips.",
      sentiment: "bullish",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
    {
      headline: "Supply constraints ease, margins expected to stay elevated",
      source: "SemiAnalysis",
      summary:
        "Supply chain commentary suggests HBM availability improving into next quarter without meaningful pricing pressure.",
      sentiment: "bullish",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    },
  ],
  BTC: [
    {
      headline: "Spot ETF inflows accelerate as macro backdrop softens",
      source: "CoinDesk",
      summary:
        "Weekly inflow data shows a sharp reacceleration in U.S. spot BTC ETFs, now approaching cycle records.",
      sentiment: "bullish",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 1),
    },
    {
      headline: "Miner hashrate hits all-time high post-halving",
      source: "The Block",
      summary:
        "Network fundamentals continue to strengthen even as price consolidates, pointing to structural conviction from producers.",
      sentiment: "neutral",
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
    },
  ],
};

const GENERIC_MOCK = (symbol: string): NewsItem[] => [
  {
    headline: `${symbol} outperforms sector peers on volume rotation`,
    source: "Market Watch",
    summary:
      "Relative strength and above-average volume suggest institutional positioning ahead of the next earnings print.",
    sentiment: "bullish",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
  {
    headline: `Analyst maintains price target on ${symbol} after channel checks`,
    source: "Barron's",
    summary:
      "Reiterates constructive view citing durable end-market demand and disciplined capital allocation.",
    sentiment: "neutral",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 10),
  },
  {
    headline: `Short interest declines in ${symbol} ahead of key catalyst`,
    source: "S3 Partners",
    summary:
      "Positioning data indicates covering activity as expectations firm for near-term upside surprise.",
    sentiment: "bullish",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
];

export async function getNews(symbol: string): Promise<NewsItem[]> {
  const sym = symbol.toUpperCase();
  // Try Yahoo Finance RSS via fetch (no key). Falls back cleanly.
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(sym)}&newsCount=6&quotesCount=0`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        },
        next: { revalidate: 300 },
      }
    );
    if (res.ok) {
      const json = await res.json();
      const items: NewsItem[] =
        (json?.news ?? []).slice(0, 6).map((n: any) => ({
          headline: n.title,
          url: n.link,
          source: n.publisher ?? "Yahoo Finance",
          publishedAt: new Date((n.providerPublishTime ?? Date.now() / 1000) * 1000),
          summary: null,
          sentiment: null,
        })) ?? [];
      if (items.length > 0) return items;
    }
  } catch {}

  return MOCK_HEADLINES[sym] ?? GENERIC_MOCK(sym);
}
