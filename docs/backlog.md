# Backlog

Items sourced from regression testing, feature planning, and open questions. Each entry references its origin in `docs/regression-findings.md` where applicable.

---

## Defects

| ID | Summary | Severity | Origin | Status |
|----|---------|----------|--------|--------|
| D1 | Equity holdings show $0 when symbol is not in the hardcoded fallback map and Yahoo Finance is unreachable | Critical | Regression Pass 2 | Open |
| D2 | BRK-B: quote fallback doesn't convert `-` → `_`, TradingView maps to wrong exchange/format | High | Regression Pass 2 | Open |

**D1 details:** `SEEDED_FALLBACKS` in `src/lib/providers/quotes.ts` covers ~20 tickers. User-added symbols (PGR, BRK) return `null` from `fallbackQuote()`, defaulting to $0. Cascades to dashboard net worth, allocation donut, and account breakdown. Fix options: (a) expand fallback map, (b) use last-known `PriceCache` value as fallback, (c) both.

**D2 details:** Two distinct issues. (a) `fallbackQuote()` does `.replace(".", "_")` but not `.replace("-", "_")`, so `BRK-B` doesn't match map key `BRK_B`. (b) `tradingViewSymbol()` doesn't handle hyphenated tickers — sends `NASDAQ:BRK-B` instead of `NYSE:BRK.B`. Files: `src/lib/providers/quotes.ts`, `src/app/assets/[symbol]/page.tsx`.

---

## Unfinished Flows

| ID | Summary | Severity | Origin |
|----|---------|----------|--------|
| P1 | Header search button has no functionality | Medium | Regression Pass 2 |
| P2 | Refresh button does not flush PriceCache | Medium | Regression Pass 2 |
| P3 | Asset detail 404s for symbols in the other portfolio | Low | Regression Pass 2 |
| P4 | CSV import has no row-level error reporting | Low | Regression Pass 2 |

---

## Enhancements

| ID | Summary | Severity | Origin |
|----|---------|----------|--------|
| E1 | Delete holding/property has no confirmation dialog | Medium | Regression Pass 2 |
| E2 | Sidebar does not highlight on sub-routes (`/assets/*`, `/properties/*`) | Low | Regression Pass 2 |
| E3 | Add Vitest + React Testing Library | — | Planning |
| E4 | Real-time quote polling or WebSocket | — | Planning |
| E5 | Multi-year reporting (year selector) | — | Planning |
| E6 | Net worth snapshot automation (daily cron) | — | Planning |
| E7 | Export holdings/statements to CSV/PDF | — | Planning |
| E8 | Mobile responsive breakpoints | — | Planning |
| E9 | Keyboard shortcuts (nav, search focus, modal dismiss) | — | Planning |

---

## Open Questions

| ID | Question | Context |
|----|----------|---------|
| Q1 | Should the fallback price map auto-populate from PriceCache (last known good price) instead of a static list? | D1 fix strategy |
| Q2 | Should the UI warn users when prices are stale (banner, toast, or badge)? | Currently silent fallback |
| Q3 | Should the app support multiple trust portfolios, or is one Personal + one Trust the permanent scope? | Architecture |
| Q4 | How should cost basis be calculated for partial lot sales? (FIFO, LIFO, specific lot) | Business rule |
| Q5 | Should rental income flow into net worth calculations or remain separate? | Business rule |
| Q6 | What defines "concentration risk" threshold? Currently hardcoded — should it be user-configurable? | Business rule |
