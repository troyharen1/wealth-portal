import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  value: number,
  opts: { compact?: boolean; decimals?: number; sign?: boolean } = {}
) {
  const { compact, decimals = 0, sign = false } = opts;
  const prefix = sign && value > 0 ? "+" : "";
  if (compact && Math.abs(value) >= 1000) {
    // Manual compact formatting — Intl.NumberFormat compact notation has
    // ICU differences between Node and browsers that cause hydration mismatches.
    const abs = Math.abs(value);
    const negPrefix = value < 0 ? "-" : "";
    let body: string;
    if (abs >= 1e9) body = `$${(abs / 1e9).toFixed(2)}B`;
    else if (abs >= 1e6) body = `$${(abs / 1e6).toFixed(2)}M`;
    else body = `$${(abs / 1e3).toFixed(1)}K`;
    return prefix + negPrefix + body;
  }
  return (
    prefix +
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value)
  );
}

export function formatNumber(value: number, decimals = 2) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPct(value: number, decimals = 2, sign = true) {
  const prefix = sign && value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(decimals)}%`;
}

export function formatDate(date: Date | string, style: "short" | "long" | "month" = "short") {
  const d = typeof date === "string" ? new Date(date) : date;
  if (style === "long") {
    return d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  if (style === "month") {
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function startOfMonth(d: Date) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function endOfMonth(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  x.setHours(23, 59, 59, 999);
  return x;
}
