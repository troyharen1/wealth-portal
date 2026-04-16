"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  LineChart,
  FileText,
  Settings as SettingsIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PortfolioKind } from "@/lib/enums";

export function Sidebar({ active }: { active: PortfolioKind }) {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/holdings", label: "Holdings", icon: Briefcase },
    ...(active === "TRUST"
      ? [
          { href: "/real-estate", label: "Real Estate", icon: Building2 },
          { href: "/reporting", label: "Reporting", icon: FileText },
        ]
      : []),
    { href: "/net-worth", label: "Net Worth", icon: LineChart },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <aside className="sticky top-[68px] hidden h-[calc(100vh-68px)] w-[220px] shrink-0 border-r border-hairline-soft bg-canvas/40 backdrop-blur lg:flex">
      <nav className="flex w-full flex-col gap-1 p-5">
        <div className="eyebrow px-3 pb-3">
          {active === "PERSONAL" ? "Personal" : "Family Trust"}
        </div>
        {items.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition",
                isActive
                  ? "bg-canvas-elevated text-ink"
                  : "text-ink-faint hover:bg-canvas-raised hover:text-ink"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r bg-champagne shadow-glow" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-champagne" : "text-ink-ghost group-hover:text-ink-muted"
                )}
              />
              {item.label}
            </Link>
          );
        })}

        <div className="mt-auto rounded-lg border border-hairline bg-canvas-raised/40 p-4">
          <div className="eyebrow mb-1.5">Live</div>
          <div className="flex items-center gap-2">
            <span className="pulse-dot" />
            <span className="text-[11px] text-ink-muted">
              Market data streaming
            </span>
          </div>
        </div>
      </nav>
    </aside>
  );
}
