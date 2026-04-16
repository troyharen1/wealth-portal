import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/shell/Header";
import { Sidebar } from "@/components/shell/Sidebar";
import { getActivePortfolio } from "@/lib/portfolio-context";

export const metadata: Metadata = {
  title: "Haren Wealth — Family Office Portal",
  description: "Premium net worth and portfolio dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const active = getActivePortfolio();
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen text-ink antialiased">
        <Header active={active} />
        <div className="mx-auto flex max-w-[1480px]">
          <Sidebar active={active} />
          <main className="relative flex-1 px-6 py-8 lg:px-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
