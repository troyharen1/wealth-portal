import { redirect } from "next/navigation";
import { getActivePortfolio } from "@/lib/portfolio-context";
import { prisma } from "@/lib/prisma";
import { getCashflowReport } from "@/lib/reporting/cashflow";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReportingClient } from "@/components/reporting/ReportingClient";

export const dynamic = "force-dynamic";

export default async function ReportingPage() {
  const active = getActivePortfolio();
  if (active !== "TRUST") redirect("/");

  const portfolio = await prisma.portfolio.findUnique({
    where: { kind: "TRUST" },
    include: { properties: { orderBy: { name: "asc" } } },
  });
  if (!portfolio) return null;

  const report = await getCashflowReport(portfolio.id);

  const statements = await prisma.incomeStatement.findMany({
    where: { property: { portfolioId: portfolio.id } },
    include: { property: true, lines: true },
    orderBy: { periodStart: "desc" },
    take: 24,
  });

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Family Trust"
        title="Income Reporting"
        subtitle="Property-level rental income, operating expenses, and cash flow rollups."
      />
      <ReportingClient
        report={report}
        properties={portfolio.properties}
        statements={statements}
      />
    </div>
  );
}
