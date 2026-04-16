"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function RefreshButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <button
      onClick={() => startTransition(() => router.refresh())}
      className="btn btn-ghost"
      title="Refresh data"
    >
      <RefreshCw
        className={cn(
          "h-4 w-4 text-ink-muted transition-transform",
          isPending && "animate-spin"
        )}
      />
    </button>
  );
}
