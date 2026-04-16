import { getActivePortfolio } from "@/lib/portfolio-context";
import { getPortfolioSummary } from "@/lib/reporting/portfolio";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const active = getActivePortfolio();
  const summary = await getPortfolioSummary(active);
  return <Dashboard summary={summary} />;
}
