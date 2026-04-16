import { cookies } from "next/headers";
import type { PortfolioKind } from "./enums";

const COOKIE_NAME = "active_portfolio";

export function getActivePortfolio(): PortfolioKind {
  const store = cookies();
  const value = store.get(COOKIE_NAME)?.value;
  return value === "TRUST" ? "TRUST" : "PERSONAL";
}

export function setActivePortfolio(kind: PortfolioKind) {
  const store = cookies();
  store.set(COOKIE_NAME, kind, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}
