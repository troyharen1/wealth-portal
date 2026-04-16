import { prisma } from "@/lib/prisma";

export interface PropertyCashflow {
  propertyId: string;
  propertyName: string;
  statementCount: number;
  totalIncome: number;
  totalExpenses: number;
  noi: number;
  debtService: number;
  netCashFlow: number;
  categories: Record<string, number>;
}

export interface CashflowReport {
  periodLabel: string;
  perProperty: PropertyCashflow[];
  totals: {
    income: number;
    expenses: number;
    noi: number;
    debtService: number;
    netCashFlow: number;
  };
  monthly: { month: string; income: number; expenses: number; noi: number }[];
  expenseBreakdown: { category: string; amount: number }[];
}

export async function getCashflowReport(
  portfolioId: string,
  year?: number
): Promise<CashflowReport> {
  const targetYear = year ?? new Date().getFullYear();
  const from = new Date(targetYear, 0, 1);
  const to = new Date(targetYear + 1, 0, 1);

  const properties = await prisma.property.findMany({
    where: { portfolioId },
    include: {
      statements: {
        where: {
          periodStart: { gte: from, lt: to },
        },
        include: { lines: true },
      },
    },
  });

  let totalIncome = 0;
  let totalExpenses = 0;
  let totalDebtService = 0;
  const expenseBreakdownMap: Record<string, number> = {};
  const monthlyMap = new Map<
    string,
    { income: number; expenses: number; noi: number }
  >();

  const perProperty: PropertyCashflow[] = properties.map((p) => {
    let pIncome = 0;
    let pExpenses = 0;
    let pDebt = 0;
    const catMap: Record<string, number> = {};
    for (const s of p.statements) {
      const monthKey = new Date(s.periodStart).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { income: 0, expenses: 0, noi: 0 });
      }
      const bucket = monthlyMap.get(monthKey)!;
      for (const line of s.lines) {
        if (line.category === "INCOME") {
          pIncome += line.amount;
          totalIncome += line.amount;
          bucket.income += line.amount;
        } else {
          const isDebt = /debt|mortgage|interest|principal/i.test(
            line.subcategory + " " + line.label
          );
          if (isDebt) {
            pDebt += line.amount;
            totalDebtService += line.amount;
          } else {
            pExpenses += line.amount;
            totalExpenses += line.amount;
            bucket.expenses += line.amount;
            catMap[line.subcategory] = (catMap[line.subcategory] ?? 0) + line.amount;
            expenseBreakdownMap[line.subcategory] =
              (expenseBreakdownMap[line.subcategory] ?? 0) + line.amount;
          }
        }
      }
      bucket.noi = bucket.income - bucket.expenses;
    }
    return {
      propertyId: p.id,
      propertyName: p.name,
      statementCount: p.statements.length,
      totalIncome: pIncome,
      totalExpenses: pExpenses,
      noi: pIncome - pExpenses,
      debtService: pDebt,
      netCashFlow: pIncome - pExpenses - pDebt,
      categories: catMap,
    };
  });

  const monthly = Array.from(monthlyMap.entries())
    .map(([month, v]) => ({ month, ...v }))
    .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

  const expenseBreakdown = Object.entries(expenseBreakdownMap)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return {
    periodLabel: `FY ${targetYear}`,
    perProperty,
    totals: {
      income: totalIncome,
      expenses: totalExpenses,
      noi: totalIncome - totalExpenses,
      debtService: totalDebtService,
      netCashFlow: totalIncome - totalExpenses - totalDebtService,
    },
    monthly,
    expenseBreakdown,
  };
}
