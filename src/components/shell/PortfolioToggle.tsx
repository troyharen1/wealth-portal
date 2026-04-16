"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { PortfolioKind } from "@/lib/enums";
import { switchPortfolio } from "@/app/actions";

export function PortfolioToggle({ active }: { active: PortfolioKind }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  const handleSwitch = (kind: PortfolioKind) => {
    if (kind === active) return;
    startTransition(async () => {
      await switchPortfolio(kind);
      router.refresh();
    });
  };

  const options: { kind: PortfolioKind; label: string; sub: string }[] = [
    { kind: "PERSONAL", label: "Personal", sub: "Individual" },
    { kind: "TRUST", label: "Family Trust", sub: "Haren Family" },
  ];

  return (
    <div
      className={cn(
        "relative inline-flex items-center rounded-full border border-hairline bg-canvas-raised/80 p-1 backdrop-blur",
        isPending && "opacity-80"
      )}
    >
      {options.map((opt) => {
        const isActive = active === opt.kind;
        return (
          <button
            key={opt.kind}
            onClick={() => handleSwitch(opt.kind)}
            className={cn(
              "relative z-10 flex items-center gap-2 rounded-full px-5 py-2 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors",
              isActive ? "text-canvas" : "text-ink-muted hover:text-ink"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="portfolio-pill"
                className="absolute inset-0 rounded-full bg-gradient-to-b from-blue-400 to-indigo-600 shadow-[0_0_20px_rgba(59,130,246,0.25)]"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isActive ? "bg-canvas" : "bg-ink-faint"
                )}
              />
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
