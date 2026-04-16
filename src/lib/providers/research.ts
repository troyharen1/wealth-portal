import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/prisma";
import type { NewsItem } from "./news";

export interface ResearchBrief {
  narrative: string;
  bullCase: string[];
  bearCase: string[];
  catalysts: string[];
  risks: string[];
  sentiment: "bullish" | "neutral" | "bearish";
  generatedAt: Date;
  source: "claude" | "mock" | "cache";
}

const MOCK_BRIEFS: Record<string, Omit<ResearchBrief, "generatedAt" | "source">> = {
  AAPL: {
    narrative:
      "Apple is transitioning from a hardware cycle story to a services + on-device AI flywheel. Near-term multiple depends on iPhone 17 demand signal and Services growth holding above 12%.",
    bullCase: [
      "Installed base of 2.2B active devices creates unmatched services monetization runway",
      "On-device Apple Intelligence positions AAPL as the consumer AI distribution layer",
      "Capital return at $100B+ per year acts as a floor valuation mechanism",
    ],
    bearCase: [
      "China iPhone share continues to erode in the face of domestic competition",
      "Services growth decelerates below 10% as regulators force App Store concessions",
      "AI feature rollout underwhelms relative to Android peers",
    ],
    catalysts: [
      "WWDC 2026 developer guidance on Apple Intelligence APIs",
      "iPhone 17 launch and pre-order window",
      "Potential search deal renegotiation with Google",
    ],
    risks: [
      "DOJ antitrust remedies around default search and App Store",
      "Currency headwinds from a strong dollar",
      "Foxconn capacity disruption risk in India ramp",
    ],
    sentiment: "bullish",
  },
  NVDA: {
    narrative:
      "Nvidia remains the primary beneficiary of a multi-year hyperscaler AI capex super-cycle. Debate is shifting from 'is the demand real' to 'how long does pricing power hold'.",
    bullCase: [
      "Blackwell and Rubin cadence sustains 50%+ ASP growth into 2027",
      "CUDA moat widens as enterprise AI workloads proliferate",
      "Hyperscaler capex guidance keeps stepping higher each quarter",
    ],
    bearCase: [
      "Custom silicon from MSFT/GOOG/AMZN begins displacing GPU share",
      "AI workload efficiency improves faster than expected, reducing chip demand",
      "Gross margin normalizes as supply rebalances",
    ],
    catalysts: [
      "Next earnings print with FY guidance update",
      "GTC developer conference announcements",
      "Hyperscaler capex disclosures",
    ],
    risks: [
      "Export control escalation on China",
      "Concentration risk — top 4 customers >40% of revenue",
      "Supply chain bottlenecks (HBM, CoWoS packaging)",
    ],
    sentiment: "bullish",
  },
  BTC: {
    narrative:
      "BTC is increasingly behaving as a macro liquidity asset. Spot ETF structural demand has created a persistent bid, while supply post-halving tightens the equation.",
    bullCase: [
      "ETF flows have structurally changed demand dynamics",
      "Post-halving supply reduction compounds with institutional adoption",
      "Macro debasement thesis strengthening with global fiscal expansion",
    ],
    bearCase: [
      "Rate environment tightens again if inflation re-accelerates",
      "Regulatory overhang in key jurisdictions",
      "Correlation to risk assets remains high during stress",
    ],
    catalysts: [
      "Ongoing spot ETF inflow trends",
      "Sovereign adoption announcements",
      "Major macro pivots from global central banks",
    ],
    risks: [
      "Custody / exchange counterparty incidents",
      "Regulatory classification changes",
      "Liquidity drawdowns during broader risk-off events",
    ],
    sentiment: "bullish",
  },
};

function genericMock(symbol: string): Omit<ResearchBrief, "generatedAt" | "source"> {
  return {
    narrative: `${symbol} is trading in line with sector averages. Watch for earnings revision trends and institutional positioning to confirm the next directional move.`,
    bullCase: [
      "Stable fundamentals with room for multiple expansion",
      "Improving estimate revision trend from sell-side analysts",
      "Favorable technical setup near multi-month support",
    ],
    bearCase: [
      "Macro sensitivity could compress multiples in a risk-off regime",
      "Competitive pressure from adjacent sector peers",
      "Execution risk on ongoing strategic initiatives",
    ],
    catalysts: [
      "Upcoming earnings report",
      "Investor day / guidance update",
      "Industry conference commentary",
    ],
    risks: [
      "Rate environment sensitivity",
      "Geographic concentration",
      "Regulatory developments",
    ],
    sentiment: "neutral",
  };
}

export async function getResearchBrief(
  symbol: string,
  companyName: string,
  kind: "EQUITY" | "CRYPTO",
  news: NewsItem[] = []
): Promise<ResearchBrief> {
  const sym = symbol.toUpperCase();

  // Check cache (valid for 24h)
  try {
    const cached = await prisma.researchSummary.findUnique({ where: { symbol: sym } });
    if (cached && Date.now() - cached.generatedAt.getTime() < 24 * 60 * 60 * 1000) {
      return {
        narrative: cached.narrative,
        bullCase: JSON.parse(cached.bullCase),
        bearCase: JSON.parse(cached.bearCase),
        catalysts: JSON.parse(cached.catalysts),
        risks: JSON.parse(cached.risks),
        sentiment: (cached.sentiment as any) ?? "neutral",
        generatedAt: cached.generatedAt,
        source: "cache",
      };
    }
  } catch {}

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (apiKey) {
    try {
      const client = new Anthropic({ apiKey });
      const headlines = news
        .slice(0, 8)
        .map((n, i) => `${i + 1}. ${n.headline}${n.source ? ` (${n.source})` : ""}`)
        .join("\n");
      const prompt = `You are a senior portfolio analyst preparing a private-wealth client briefing.

Ticker: ${sym}
Name: ${companyName}
Asset class: ${kind}

Recent headlines:
${headlines || "(no headlines available)"}

Produce a concise but substantive research brief with:
- narrative: 2-3 sentence current-state thesis
- bullCase: 3 bullets
- bearCase: 3 bullets
- catalysts: 3 upcoming catalysts
- risks: 3 key risks
- sentiment: "bullish" | "neutral" | "bearish"

Return ONLY valid JSON in this exact shape:
{"narrative":"...","bullCase":["..","..",".."],"bearCase":["..","..",".."],"catalysts":["..","..",".."],"risks":["..","..",".."],"sentiment":"..."}`;

      const msg = await client.messages.create({
        model: "claude-opus-4-6",
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      });
      const text = msg.content
        .filter((c): c is { type: "text"; text: string } => c.type === "text")
        .map((c) => c.text)
        .join("");
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const brief: ResearchBrief = {
          narrative: parsed.narrative,
          bullCase: parsed.bullCase,
          bearCase: parsed.bearCase,
          catalysts: parsed.catalysts,
          risks: parsed.risks,
          sentiment: parsed.sentiment ?? "neutral",
          generatedAt: new Date(),
          source: "claude",
        };
        try {
          await prisma.researchSummary.upsert({
            where: { symbol: sym },
            update: {
              narrative: brief.narrative,
              bullCase: JSON.stringify(brief.bullCase),
              bearCase: JSON.stringify(brief.bearCase),
              catalysts: JSON.stringify(brief.catalysts),
              risks: JSON.stringify(brief.risks),
              sentiment: brief.sentiment,
            },
            create: {
              symbol: sym,
              narrative: brief.narrative,
              bullCase: JSON.stringify(brief.bullCase),
              bearCase: JSON.stringify(brief.bearCase),
              catalysts: JSON.stringify(brief.catalysts),
              risks: JSON.stringify(brief.risks),
              sentiment: brief.sentiment,
            },
          });
        } catch {}
        return brief;
      }
    } catch (err) {
      // fall through to mock
    }
  }

  const base = MOCK_BRIEFS[sym] ?? genericMock(sym);
  return { ...base, generatedAt: new Date(), source: "mock" };
}
