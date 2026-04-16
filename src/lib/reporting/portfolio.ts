import { prisma } from "@/lib/prisma";
import { getQuotes } from "@/lib/providers/quotes";
import type { PortfolioKind } from "@/lib/enums";

export interface EnrichedHolding {
  id: string;
  accountId: string;
  accountName: string;
  accountKind: string;
  kind: string;
  symbol: string;
  name: string;
  quantity: number;
  avgCost: number;
  currentPrice: number;
  marketValue: number;
  costBasis: number;
  unrealizedGain: number;
  unrealizedGainPct: number;
  dayChangePct: number;
  dayChangeAbs: number;
  sector: string | null;
  notes: string | null;
}

export interface PortfolioSummary {
  portfolio: {
    id: string;
    kind: PortfolioKind;
    name: string;
  };
  holdings: EnrichedHolding[];
  accounts: {
    id: string;
    kind: string;
    name: string;
    institution: string | null;
    value: number;
    costBasis: number;
    gain: number;
    gainPct: number;
    holdingsCount: number;
  }[];
  properties: {
    id: string;
    name: string;
    address: string;
    city: string | null;
    state: string | null;
    type: string;
    marketValue: number;
    debtBalance: number;
    equity: number;
    monthlyRent: number;
    occupancy: string;
    notes: string | null;
  }[];
  totals: {
    liquidValue: number;
    cryptoValue: number;
    cashValue: number;
    equityValue: number;
    realEstateValue: number;
    debtTotal: number;
    netWorth: number;
    costBasis: number;
    totalGain: number;
    totalGainPct: number;
    dayChangeAbs: number;
    dayChangePct: number;
  };
}

export async function getPortfolioSummary(
  kind: PortfolioKind
): Promise<PortfolioSummary> {
  const portfolio = await prisma.portfolio.findUnique({
    where: { kind },
    include: {
      accounts: { include: { holdings: true } },
      properties: true,
    },
  });
  if (!portfolio) throw new Error(`Portfolio ${kind} not found`);

  // Gather unique symbols to fetch quotes
  const quoteTargets = new Map<string, "EQUITY" | "CRYPTO">();
  for (const account of portfolio.accounts) {
    for (const h of account.holdings) {
      if (h.kind === "CASH") continue;
      quoteTargets.set(h.symbol, h.kind as "EQUITY" | "CRYPTO");
    }
  }
  const quotes = await getQuotes(
    Array.from(quoteTargets.entries()).map(([symbol, kind]) => ({ symbol, kind }))
  );

  const holdings: EnrichedHolding[] = [];
  let liquidValue = 0;
  let cryptoValue = 0;
  let cashValue = 0;
  let equityValue = 0;
  let costBasis = 0;
  let dayChangeAbs = 0;

  const accountSummaries: PortfolioSummary["accounts"] = [];
  for (const account of portfolio.accounts) {
    let accountValue = 0;
    let accountCost = 0;
    for (const h of account.holdings) {
      const q = quotes[h.symbol];
      const price = h.kind === "CASH" ? 1 : q?.price ?? h.avgCost;
      const prev = h.kind === "CASH" ? 1 : q?.previousClose ?? price;
      const mv = h.quantity * price;
      const cb = h.quantity * h.avgCost;
      const gain = mv - cb;
      const gainPct = cb > 0 ? (gain / cb) * 100 : 0;
      const dcAbs = (price - prev) * h.quantity;
      const dcPct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
      accountValue += mv;
      accountCost += cb;
      costBasis += cb;
      dayChangeAbs += dcAbs;
      if (h.kind === "EQUITY") equityValue += mv;
      else if (h.kind === "CRYPTO") cryptoValue += mv;
      else if (h.kind === "CASH") cashValue += mv;
      holdings.push({
        id: h.id,
        accountId: h.accountId,
        accountName: account.name,
        accountKind: account.kind,
        kind: h.kind,
        symbol: h.symbol,
        name: h.name,
        quantity: h.quantity,
        avgCost: h.avgCost,
        currentPrice: price,
        marketValue: mv,
        costBasis: cb,
        unrealizedGain: gain,
        unrealizedGainPct: gainPct,
        dayChangeAbs: dcAbs,
        dayChangePct: dcPct,
        sector: h.sector,
        notes: h.notes,
      });
    }
    accountSummaries.push({
      id: account.id,
      kind: account.kind,
      name: account.name,
      institution: account.institution,
      value: accountValue,
      costBasis: accountCost,
      gain: accountValue - accountCost,
      gainPct: accountCost > 0 ? ((accountValue - accountCost) / accountCost) * 100 : 0,
      holdingsCount: account.holdings.length,
    });
  }

  liquidValue = equityValue + cryptoValue;

  const propertiesSummary = portfolio.properties.map((p) => ({
    id: p.id,
    name: p.name,
    address: p.address,
    city: p.city,
    state: p.state,
    type: p.type,
    marketValue: p.marketValue,
    debtBalance: p.debtBalance,
    equity: p.marketValue - p.debtBalance,
    monthlyRent: p.monthlyRent,
    occupancy: p.occupancy,
    notes: p.notes,
  }));

  const realEstateValue = propertiesSummary.reduce((a, b) => a + b.marketValue, 0);
  const debtTotal = propertiesSummary.reduce((a, b) => a + b.debtBalance, 0);
  const netWorth = liquidValue + cashValue + realEstateValue - debtTotal;
  const totalGain = liquidValue + cashValue - costBasis;
  const totalGainPct = costBasis > 0 ? (totalGain / costBasis) * 100 : 0;
  const dayChangePct =
    liquidValue - dayChangeAbs > 0 ? (dayChangeAbs / (liquidValue - dayChangeAbs)) * 100 : 0;

  return {
    portfolio: {
      id: portfolio.id,
      kind: portfolio.kind as PortfolioKind,
      name: portfolio.name,
    },
    holdings,
    accounts: accountSummaries,
    properties: propertiesSummary,
    totals: {
      liquidValue,
      cryptoValue,
      cashValue,
      equityValue,
      realEstateValue,
      debtTotal,
      netWorth,
      costBasis,
      totalGain,
      totalGainPct,
      dayChangeAbs,
      dayChangePct,
    },
  };
}
