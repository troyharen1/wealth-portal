import { getActivePortfolio } from "@/lib/portfolio-context";
import { getPortfolioSummary } from "@/lib/reporting/portfolio";
import { HoldingsClient } from "@/components/holdings/HoldingsClient";
import { PageHeader } from "@/components/ui/PageHeader";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HoldingsPage() {
  const active = getActivePortfolio();
  const summary = await getPortfolioSummary(active);
  const accounts = await prisma.account.findMany({
    where: { portfolio: { kind: active } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={active === "PERSONAL" ? "Personal Portfolio" : "Family Trust"}
        title="Holdings"
        subtitle="Every position across every account, in one editable view."
      />
      <HoldingsClient summary={summary} accounts={accounts} />
    </div>
  );
}
