import { getActivePortfolio } from "@/lib/portfolio-context";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { RealEstateClient } from "@/components/real-estate/RealEstateClient";

export const dynamic = "force-dynamic";

export default async function RealEstatePage() {
  const active = getActivePortfolio();
  if (active !== "TRUST") {
    redirect("/");
  }
  const portfolio = await prisma.portfolio.findUnique({
    where: { kind: "TRUST" },
    include: {
      properties: {
        include: {
          statements: { include: { lines: true } },
        },
        orderBy: { name: "asc" },
      },
    },
  });
  if (!portfolio) return null;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Family Trust"
        title="Real Estate"
        subtitle="Property holdings, equity positions, and operating performance."
      />
      <RealEstateClient portfolioId={portfolio.id} properties={portfolio.properties} />
    </div>
  );
}
