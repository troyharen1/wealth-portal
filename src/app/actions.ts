"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  ACCOUNT_KINDS,
  HOLDING_KINDS,
  LINE_CATEGORIES,
  OCCUPANCY_STATUS,
  PORTFOLIO_KINDS,
  PROPERTY_TYPES,
  type PortfolioKind,
} from "@/lib/enums";

const PortfolioKindSchema = z.enum(PORTFOLIO_KINDS);

export async function switchPortfolio(kind: PortfolioKind) {
  const parsed = PortfolioKindSchema.parse(kind);
  cookies().set("active_portfolio", parsed, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

const HoldingSchema = z.object({
  id: z.string().optional(),
  accountId: z.string().min(1),
  kind: z.enum(HOLDING_KINDS),
  symbol: z.string().min(1).max(16),
  name: z.string().min(1),
  quantity: z.coerce.number().min(0),
  avgCost: z.coerce.number().min(0),
  sector: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function saveHolding(input: unknown) {
  const data = HoldingSchema.parse(input);
  const symbol = data.symbol.toUpperCase().trim();
  if (data.id) {
    await prisma.holding.update({
      where: { id: data.id },
      data: {
        accountId: data.accountId,
        kind: data.kind,
        symbol,
        name: data.name,
        quantity: data.quantity,
        avgCost: data.avgCost,
        sector: data.sector ?? null,
        tags: data.tags ?? null,
        notes: data.notes ?? null,
      },
    });
  } else {
    await prisma.holding.create({
      data: {
        accountId: data.accountId,
        kind: data.kind,
        symbol,
        name: data.name,
        quantity: data.quantity,
        avgCost: data.avgCost,
        sector: data.sector ?? null,
        tags: data.tags ?? null,
        notes: data.notes ?? null,
      },
    });
  }
  revalidatePath("/", "layout");
}

export async function deleteHolding(id: string) {
  await prisma.holding.delete({ where: { id } });
  revalidatePath("/", "layout");
}

const AccountSchema = z.object({
  id: z.string().optional(),
  portfolioId: z.string(),
  kind: z.enum(ACCOUNT_KINDS),
  name: z.string().min(1),
  institution: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function saveAccount(input: unknown) {
  const data = AccountSchema.parse(input);
  if (data.id) {
    await prisma.account.update({
      where: { id: data.id },
      data: {
        kind: data.kind,
        name: data.name,
        institution: data.institution ?? null,
        notes: data.notes ?? null,
      },
    });
  } else {
    await prisma.account.create({
      data: {
        portfolioId: data.portfolioId,
        kind: data.kind,
        name: data.name,
        institution: data.institution ?? null,
        notes: data.notes ?? null,
      },
    });
  }
  revalidatePath("/", "layout");
}

const PropertySchema = z.object({
  id: z.string().optional(),
  portfolioId: z.string(),
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  zip: z.string().optional().nullable(),
  type: z.enum(PROPERTY_TYPES),
  marketValue: z.coerce.number().min(0),
  debtBalance: z.coerce.number().min(0),
  monthlyRent: z.coerce.number().min(0),
  occupancy: z.enum(OCCUPANCY_STATUS),
  notes: z.string().optional().nullable(),
});

export async function saveProperty(input: unknown) {
  const data = PropertySchema.parse(input);
  if (data.id) {
    await prisma.property.update({
      where: { id: data.id },
      data: {
        name: data.name,
        address: data.address,
        city: data.city ?? null,
        state: data.state ?? null,
        zip: data.zip ?? null,
        type: data.type,
        marketValue: data.marketValue,
        debtBalance: data.debtBalance,
        monthlyRent: data.monthlyRent,
        occupancy: data.occupancy,
        notes: data.notes ?? null,
      },
    });
  } else {
    await prisma.property.create({
      data: {
        portfolioId: data.portfolioId,
        name: data.name,
        address: data.address,
        city: data.city ?? null,
        state: data.state ?? null,
        zip: data.zip ?? null,
        type: data.type,
        marketValue: data.marketValue,
        debtBalance: data.debtBalance,
        monthlyRent: data.monthlyRent,
        occupancy: data.occupancy,
        notes: data.notes ?? null,
      },
    });
  }
  revalidatePath("/", "layout");
}

export async function deleteProperty(id: string) {
  await prisma.property.delete({ where: { id } });
  revalidatePath("/", "layout");
}

const IncomeLineInputSchema = z.object({
  category: z.enum(LINE_CATEGORIES),
  subcategory: z.string().min(1),
  label: z.string().min(1),
  amount: z.coerce.number(),
});

const StatementSchema = z.object({
  id: z.string().optional(),
  propertyId: z.string(),
  periodStart: z.string(),
  periodEnd: z.string(),
  notes: z.string().optional().nullable(),
  lines: z.array(IncomeLineInputSchema).min(1),
});

export async function saveIncomeStatement(input: unknown) {
  const data = StatementSchema.parse(input);
  if (data.id) {
    await prisma.incomeLine.deleteMany({ where: { statementId: data.id } });
    await prisma.incomeStatement.update({
      where: { id: data.id },
      data: {
        propertyId: data.propertyId,
        periodStart: new Date(data.periodStart),
        periodEnd: new Date(data.periodEnd),
        notes: data.notes ?? null,
        lines: { create: data.lines },
      },
    });
  } else {
    await prisma.incomeStatement.create({
      data: {
        propertyId: data.propertyId,
        periodStart: new Date(data.periodStart),
        periodEnd: new Date(data.periodEnd),
        notes: data.notes ?? null,
        lines: { create: data.lines },
      },
    });
  }
  revalidatePath("/", "layout");
}

export async function deleteIncomeStatement(id: string) {
  await prisma.incomeStatement.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function importIncomeStatementsCsv(csv: string) {
  // CSV columns: period_start,period_end,property,category,subcategory,label,amount
  const lines = csv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) throw new Error("Empty or invalid CSV");
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const idx = (k: string) => header.indexOf(k);
  const required = [
    "period_start",
    "period_end",
    "property",
    "category",
    "subcategory",
    "label",
    "amount",
  ];
  for (const r of required) {
    if (idx(r) === -1) throw new Error(`Missing CSV column: ${r}`);
  }
  type Group = {
    propertyName: string;
    periodStart: string;
    periodEnd: string;
    lines: { category: string; subcategory: string; label: string; amount: number }[];
  };
  const groups = new Map<string, Group>();
  for (const row of lines.slice(1)) {
    const cells = row.split(",").map((c) => c.trim());
    const key = `${cells[idx("property")]}|${cells[idx("period_start")]}|${cells[idx("period_end")]}`;
    if (!groups.has(key)) {
      groups.set(key, {
        propertyName: cells[idx("property")],
        periodStart: cells[idx("period_start")],
        periodEnd: cells[idx("period_end")],
        lines: [],
      });
    }
    groups.get(key)!.lines.push({
      category: cells[idx("category")].toUpperCase(),
      subcategory: cells[idx("subcategory")],
      label: cells[idx("label")],
      amount: Number(cells[idx("amount")]),
    });
  }
  let imported = 0;
  for (const g of groups.values()) {
    const property = await prisma.property.findFirst({
      where: { name: { equals: g.propertyName } },
    });
    if (!property) continue;
    await prisma.incomeStatement.create({
      data: {
        propertyId: property.id,
        periodStart: new Date(g.periodStart),
        periodEnd: new Date(g.periodEnd),
        lines: { create: g.lines as any },
      },
    });
    imported++;
  }
  revalidatePath("/", "layout");
  return { imported };
}

export async function saveAppSetting(key: string, value: string) {
  await prisma.appSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}
