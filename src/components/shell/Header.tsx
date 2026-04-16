import Link from "next/link";
import { PortfolioToggle } from "./PortfolioToggle";
import type { PortfolioKind } from "@/lib/enums";
import { RefreshButton } from "./RefreshButton";
import { Settings, Search } from "lucide-react";

export function Header({ active }: { active: PortfolioKind }) {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline-soft bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1480px] items-center justify-between px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-400 to-indigo-600 shadow-[0_0_16px_rgba(59,130,246,0.3)]" />
            <div className="absolute inset-0 rounded-md bg-gradient-to-tr from-transparent via-white/25 to-transparent" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[18px] tracking-tight text-ink">
              Haren Wealth
            </span>
            <span className="eyebrow mt-0.5 text-[9px]">Family Office Portal</span>
          </div>
        </Link>

        <PortfolioToggle active={active} />

        <div className="flex items-center gap-2">
          <button className="btn-ghost btn">
            <Search className="h-4 w-4 text-ink-muted" />
          </button>
          <RefreshButton />
          <Link href="/settings" className="btn-ghost btn">
            <Settings className="h-4 w-4 text-ink-muted" />
          </Link>
        </div>
      </div>
    </header>
  );
}
