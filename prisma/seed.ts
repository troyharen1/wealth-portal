import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Wealth Portal database...");

  // Clean slate
  await prisma.incomeLine.deleteMany();
  await prisma.incomeStatement.deleteMany();
  await prisma.property.deleteMany();
  await prisma.holding.deleteMany();
  await prisma.account.deleteMany();
  await prisma.netWorthSnapshot.deleteMany();
  await prisma.portfolio.deleteMany();

  // ===== PERSONAL PORTFOLIO =====
  const personal = await prisma.portfolio.create({
    data: { kind: "PERSONAL", name: "Personal Portfolio" },
  });

  const taxable = await prisma.account.create({
    data: {
      portfolioId: personal.id,
      kind: "TAXABLE",
      name: "Individual Brokerage",
      institution: "Fidelity",
    },
  });

  const fourOhOneK = await prisma.account.create({
    data: {
      portfolioId: personal.id,
      kind: "RETIREMENT_401K",
      name: "Employer 401(k)",
      institution: "Empower",
    },
  });

  const roth = await prisma.account.create({
    data: {
      portfolioId: personal.id,
      kind: "ROTH_IRA",
      name: "Roth IRA",
      institution: "Fidelity",
    },
  });

  const cryptoWallet = await prisma.account.create({
    data: {
      portfolioId: personal.id,
      kind: "CRYPTO",
      name: "Self-Custody Wallet",
      institution: "Ledger Nano",
    },
  });

  const personalCash = await prisma.account.create({
    data: {
      portfolioId: personal.id,
      kind: "CASH",
      name: "High-Yield Savings",
      institution: "Marcus",
    },
  });

  await prisma.holding.createMany({
    data: [
      { accountId: taxable.id, kind: "EQUITY", symbol: "AAPL", name: "Apple Inc.", quantity: 120, avgCost: 148.2, sector: "Technology" },
      { accountId: taxable.id, kind: "EQUITY", symbol: "MSFT", name: "Microsoft Corp.", quantity: 55, avgCost: 298.44, sector: "Technology" },
      { accountId: taxable.id, kind: "EQUITY", symbol: "NVDA", name: "NVIDIA Corp.", quantity: 180, avgCost: 62.1, sector: "Semiconductors" },
      { accountId: taxable.id, kind: "EQUITY", symbol: "GOOGL", name: "Alphabet Inc.", quantity: 80, avgCost: 128.9, sector: "Communication Services" },
      { accountId: taxable.id, kind: "EQUITY", symbol: "META", name: "Meta Platforms", quantity: 40, avgCost: 302.1, sector: "Communication Services" },
      { accountId: taxable.id, kind: "EQUITY", symbol: "COST", name: "Costco Wholesale", quantity: 15, avgCost: 712.4, sector: "Consumer Defensive" },
      { accountId: taxable.id, kind: "EQUITY", symbol: "V", name: "Visa Inc.", quantity: 60, avgCost: 224.8, sector: "Financial Services" },

      { accountId: fourOhOneK.id, kind: "EQUITY", symbol: "VOO", name: "Vanguard S&P 500 ETF", quantity: 340, avgCost: 412.55, sector: "Index" },
      { accountId: fourOhOneK.id, kind: "EQUITY", symbol: "QQQ", name: "Invesco QQQ Trust", quantity: 160, avgCost: 398.2, sector: "Index" },
      { accountId: fourOhOneK.id, kind: "EQUITY", symbol: "VTI", name: "Vanguard Total Market", quantity: 120, avgCost: 240.1, sector: "Index" },

      { accountId: roth.id, kind: "EQUITY", symbol: "AVGO", name: "Broadcom Inc.", quantity: 70, avgCost: 95.8, sector: "Semiconductors" },
      { accountId: roth.id, kind: "EQUITY", symbol: "LLY", name: "Eli Lilly & Co.", quantity: 18, avgCost: 612.2, sector: "Healthcare" },
      { accountId: roth.id, kind: "EQUITY", symbol: "UNH", name: "UnitedHealth Group", quantity: 22, avgCost: 488.4, sector: "Healthcare" },

      { accountId: cryptoWallet.id, kind: "CRYPTO", symbol: "BTC", name: "Bitcoin", quantity: 1.85, avgCost: 42100 },
      { accountId: cryptoWallet.id, kind: "CRYPTO", symbol: "ETH", name: "Ethereum", quantity: 18.5, avgCost: 2240 },
      { accountId: cryptoWallet.id, kind: "CRYPTO", symbol: "SOL", name: "Solana", quantity: 160, avgCost: 78.5 },

      { accountId: personalCash.id, kind: "CASH", symbol: "USD", name: "US Dollar", quantity: 84200, avgCost: 1 },
    ],
  });

  // ===== FAMILY TRUST PORTFOLIO =====
  const trust = await prisma.portfolio.create({
    data: { kind: "TRUST", name: "Haren Family Trust" },
  });

  const trustBrokerage = await prisma.account.create({
    data: {
      portfolioId: trust.id,
      kind: "TRUST_BROKERAGE",
      name: "Trust Brokerage",
      institution: "Charles Schwab",
    },
  });

  const trustCash = await prisma.account.create({
    data: {
      portfolioId: trust.id,
      kind: "TRUST_CASH",
      name: "Trust Operating Account",
      institution: "Chase Business",
    },
  });

  await prisma.holding.createMany({
    data: [
      { accountId: trustBrokerage.id, kind: "EQUITY", symbol: "BRK-B", name: "Berkshire Hathaway B", quantity: 150, avgCost: 312.8, sector: "Financial Services" },
      { accountId: trustBrokerage.id, kind: "EQUITY", symbol: "JPM", name: "JPMorgan Chase", quantity: 220, avgCost: 148.2, sector: "Financial Services" },
      { accountId: trustBrokerage.id, kind: "EQUITY", symbol: "VOO", name: "Vanguard S&P 500 ETF", quantity: 400, avgCost: 398.1, sector: "Index" },
      { accountId: trustBrokerage.id, kind: "EQUITY", symbol: "AMZN", name: "Amazon.com", quantity: 110, avgCost: 142.5, sector: "Consumer Discretionary" },
      { accountId: trustBrokerage.id, kind: "CRYPTO", symbol: "BTC", name: "Bitcoin", quantity: 3.2, avgCost: 51000 },
      { accountId: trustCash.id, kind: "CASH", symbol: "USD", name: "US Dollar", quantity: 218500, avgCost: 1 },
    ],
  });

  const prop1 = await prisma.property.create({
    data: {
      portfolioId: trust.id,
      name: "Birchwood Duplex",
      address: "214 Birchwood Lane",
      city: "Columbus",
      state: "OH",
      zip: "43215",
      type: "MULTI_FAMILY",
      marketValue: 625000,
      debtBalance: 312000,
      monthlyRent: 4800,
      occupancy: "OCCUPIED",
      notes: "Fully leased. Tenants renewed Jan 2026.",
    },
  });
  const prop2 = await prisma.property.create({
    data: {
      portfolioId: trust.id,
      name: "Lakeside SFR",
      address: "1108 Lakeside Drive",
      city: "Grandview Heights",
      state: "OH",
      zip: "43212",
      type: "SINGLE_FAMILY",
      marketValue: 485000,
      debtBalance: 198000,
      monthlyRent: 3100,
      occupancy: "OCCUPIED",
      notes: "Long-term tenant, 5 years.",
    },
  });
  const prop3 = await prisma.property.create({
    data: {
      portfolioId: trust.id,
      name: "Short North Condo",
      address: "66 E Russell St #412",
      city: "Columbus",
      state: "OH",
      zip: "43215",
      type: "CONDO",
      marketValue: 398000,
      debtBalance: 184000,
      monthlyRent: 2650,
      occupancy: "OCCUPIED",
      notes: "Urban core, strong rental demand.",
    },
  });

  const properties = [prop1, prop2, prop3];
  const currentYear = new Date().getFullYear();
  for (const prop of properties) {
    for (let m = 0; m < 6; m++) {
      const periodStart = new Date(currentYear, m, 1);
      const periodEnd = new Date(currentYear, m + 1, 0);
      const income = prop.monthlyRent * (m === 2 && prop.id === prop3.id ? 0.5 : 1);
      const mgmt = Math.round(income * 0.08);
      const maint = 120 + Math.round(Math.random() * 400);
      const insurance = Math.round(prop.marketValue * 0.00035);
      const taxes = Math.round(prop.marketValue * 0.0015);
      const hoa = prop.type === "CONDO" ? 275 : 0;
      const utilities = prop.type === "MULTI_FAMILY" ? 180 : 0;
      const interest = Math.round((prop.debtBalance * 0.06) / 12);
      const principal = Math.round((prop.debtBalance * 0.02) / 12);

      const stmt = await prisma.incomeStatement.create({
        data: {
          propertyId: prop.id,
          periodStart,
          periodEnd,
          notes: `Monthly statement for ${periodStart.toLocaleString("default", {
            month: "long",
            year: "numeric",
          })}`,
        },
      });

      await prisma.incomeLine.createMany({
        data: [
          { statementId: stmt.id, category: "INCOME", subcategory: "Rent", label: "Base Rent", amount: income },
          ...(m % 3 === 0
            ? [{ statementId: stmt.id, category: "INCOME", subcategory: "Other", label: "Late Fees", amount: 55 }]
            : []),
          { statementId: stmt.id, category: "EXPENSE", subcategory: "Property Management", label: "Mgmt Fee", amount: mgmt },
          { statementId: stmt.id, category: "EXPENSE", subcategory: "Maintenance", label: "Routine Maintenance", amount: maint },
          { statementId: stmt.id, category: "EXPENSE", subcategory: "Insurance", label: "Property Insurance", amount: Math.round(insurance / 12) },
          { statementId: stmt.id, category: "EXPENSE", subcategory: "Taxes", label: "Property Tax", amount: Math.round(taxes / 12) },
          ...(hoa > 0 ? [{ statementId: stmt.id, category: "EXPENSE" as const, subcategory: "HOA", label: "HOA Dues", amount: hoa }] : []),
          ...(utilities > 0 ? [{ statementId: stmt.id, category: "EXPENSE" as const, subcategory: "Utilities", label: "Common Area Utilities", amount: utilities }] : []),
          { statementId: stmt.id, category: "EXPENSE", subcategory: "Debt Service", label: "Mortgage Interest", amount: interest },
          { statementId: stmt.id, category: "EXPENSE", subcategory: "Debt Service", label: "Mortgage Principal", amount: principal },
        ],
      });
    }
  }

  // ===== NET WORTH HISTORY =====
  // 180 days of snapshots with realistic drift & volatility
  const personalStart = 880_000;
  const trustStart = 2_640_000;
  for (let i = 180; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const progress = (180 - i) / 180;
    const drift = 1 + progress * 0.14;
    const noise = 1 + (Math.sin(i / 5) + Math.cos(i / 11)) * 0.012;
    const personalValue = personalStart * drift * noise;
    const trustValue = trustStart * (1 + progress * 0.08) * (1 + Math.cos(i / 9) * 0.008);

    await prisma.netWorthSnapshot.upsert({
      where: { portfolioId_date: { portfolioId: personal.id, date } },
      update: {
        totalValue: personalValue,
        liquidValue: personalValue * 0.9,
        realEstateValue: 0,
        cashValue: personalValue * 0.09,
        debtTotal: 0,
      },
      create: {
        portfolioId: personal.id,
        date,
        totalValue: personalValue,
        liquidValue: personalValue * 0.9,
        realEstateValue: 0,
        cashValue: personalValue * 0.09,
        debtTotal: 0,
      },
    });

    await prisma.netWorthSnapshot.upsert({
      where: { portfolioId_date: { portfolioId: trust.id, date } },
      update: {
        totalValue: trustValue,
        liquidValue: trustValue * 0.4,
        realEstateValue: trustValue * 0.55,
        cashValue: trustValue * 0.05,
        debtTotal: 694_000,
      },
      create: {
        portfolioId: trust.id,
        date,
        totalValue: trustValue,
        liquidValue: trustValue * 0.4,
        realEstateValue: trustValue * 0.55,
        cashValue: trustValue * 0.05,
        debtTotal: 694_000,
      },
    });
  }

  console.log("Seeded Personal + Trust portfolios, holdings, 3 properties, 6mo statements, 180 days net worth history.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
