import { getActivePortfolio } from "@/lib/portfolio-context";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { NetWorthHistoryClient } from "@/components/net-worth/NetWorthHistoryClient";

export const dynamic = "force-dynamic";

export default async function NetWorthPage() {
  const active = getActivePortfolio();
  const portfolio = await prisma.portfolio.findUnique({
    where: { kind: active },
  });
  if (!portfolio) return null;

  const snapshots = await prisma.netWorthSnapshot.findMany({
    where: { portfolioId: portfolio.id },
    orderBy: { date: "asc" },
  });

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={active === "PERSONAL" ? "Personal" : "Family Trust"}
        title="Net Worth History"
        subtitle="Track wealth progression across composition layers and time horizons."
      />
      <NetWorthHistoryClient snapshots={snapshots} />
    </div>
  );
}
