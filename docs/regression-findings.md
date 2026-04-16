# Regression Findings — Wealth Portal

---

## Priority Summary

| # | Finding | Category | Severity | Action |
|---|---------|----------|----------|--------|
| 1 | Equity holdings display $0 market value | Defect | Critical | Fix before use — net worth is wrong |
| 2 | BRK-B symbol fails in quote lookup and TradingView | Defect | High | Fix — position appears worthless |
| 3 | Header search button is non-functional | Placeholder | Medium | Complete or remove from header |
| 4 | Refresh button does not flush price cache | Placeholder | Medium | Wire cache invalidation |
| 5 | Asset detail 404s for cross-portfolio symbols | Placeholder | Low | Show read-only view or prompt |
| 6 | CSV import has no row-level error reporting | Placeholder | Low | Add validation feedback |
| 7 | Delete actions have no confirmation dialog | Enhancement | Medium | Add confirm before destructive action |
| 8 | Sidebar does not highlight on sub-routes | Enhancement | Low | Match `/assets/*` → Holdings, `/properties/*` → Real Estate |
| 9 | Fallback price strategy — cache vs. hardcoded list | Open Question | — | Decide approach |
| 10 | Stale price indicator — should the UI warn? | Open Question | — | Decide approach |

---

## 2026-04-12 — Pass 1: Full Route Verification

**Scope:** All primary routes in both portfolio modes
**Result:** PASS after 3 in-session fixes

Fixes applied during this pass (already committed):
1. `src/lib/utils.ts` — Replaced `Intl.NumberFormat` compact with manual K/M/B suffixes to resolve hydration mismatch.
2. `src/app/properties/[id]/page.tsx` — Extracted Recharts into a `"use client"` component to fix SSR crash.
3. `src/app/assets/[symbol]/page.tsx` — Added AMEX/NYSE symbol lookup for TradingView exchange prefixes.

---

## 2026-04-12 — Pass 2: Full Regression Inspection

**Scope:** All routes, modals, header controls, route guards, cross-portfolio navigation
**Result:** PARTIAL — 2 confirmed defects, 4 placeholder flows, 2 enhancements, 2 open questions

---

### 1. Confirmed Defects

#### D1. Equity holdings display $0 market value

| Field | Detail |
|---|---|
| **Observed behavior** | Personal dashboard shows net worth of $216,022. Allocation donut shows only Crypto (61%) and Cash (39%) — no equities. Account breakdown shows Individual Brokerage $0, 401(k) $0, Roth IRA $0. Top movers list shows PGR $0 and BRK $0. |
| **Expected behavior** | All equity holdings should display a non-zero market value, even when external APIs are unreachable. Net worth should reflect the full portfolio. |
| **Reproduction steps** | 1. Set portfolio to PERSONAL via toggle. 2. Navigate to `/`. 3. Observe hero net worth and allocation donut. 4. Navigate to `/holdings` — PGR and BRK rows show $0.00 price and $0 market value. |
| **Severity** | **Critical** — The most prominent number in the app (hero net worth) is wrong. User would see their portfolio as ~$216K instead of ~$771K. |
| **Evidence** | Dashboard screenshot shows $216,022 net worth. Holdings table shows PGR and BRK with $0.00 price. No console errors — graceful degradation works, but data is silently wrong. |
| **Suspected root cause** | *Hypothesis (verified):* The `SEEDED_FALLBACKS` map in `src/lib/providers/quotes.ts` covers ~20 tickers. The DB contains user-added symbols (PGR, BRK) that are NOT in this map. When Yahoo Finance is unreachable, `fallbackQuote()` returns `null` for these symbols, and the system defaults to price $0. The fallback chain is: Yahoo API → PriceCache → SEEDED_FALLBACKS → $0. The gap is between PriceCache (empty for never-fetched symbols) and the hardcoded list. |

#### D2. BRK-B symbol fails in quote lookup and TradingView chart

| Field | Detail |
|---|---|
| **Observed behavior** | On `/assets/BRK-B`: (a) Price shows $0.00 with a "NONE" source badge. Unrealized gain shows -$46,920 / -100.00%. (b) TradingView chart shows "This symbol doesn't exist" for `NASDAQ:BRK-B`. |
| **Expected behavior** | BRK-B should resolve to a valid price (~$478) from the fallback map. TradingView should load the chart for Berkshire Hathaway Class B. |
| **Reproduction steps** | 1. Set portfolio to TRUST. 2. Navigate to `/holdings`. 3. Click the BRK-B row to go to `/assets/BRK-B`. 4. Observe $0.00 price and broken TradingView chart. |
| **Severity** | **High** — A specific Trust portfolio holding appears worthless, and the chart is broken. Affects trust net worth accuracy. |
| **Evidence** | Asset detail screenshot shows $0.00 price, -100% gain. TradingView embed shows red error: "This symbol doesn't exist" for `NASDAQ:BRK-B`. |
| **Suspected root cause** | *Verified:* Two distinct bugs. (a) `fallbackQuote()` normalizes symbols with `.replace(".", "_")` but does NOT replace `-` → `_`. The map key is `BRK_B`, but the lookup key remains `BRK-B` — no match. (b) `tradingViewSymbol()` defaults to `NASDAQ:` prefix, but BRK-B is not in the `NYSE_SYMBOLS` set and TradingView expects `NYSE:BRK.B` (dot separator, not hyphen). |

---

### 2. Unfinished / Placeholder Functionality

#### P1. Header search button is non-functional

| Field | Detail |
|---|---|
| **Observed behavior** | Clicking the magnifying glass icon in the header does nothing. No modal, no focus change, no console output. |
| **Expected behavior** | Either open a search overlay/modal for finding holdings, properties, or pages — or remove the icon if search is not planned. |
| **Reproduction steps** | 1. On any page, click the magnifying glass icon in the header (between the portfolio toggle and refresh icon). 2. Nothing happens. |
| **Severity** | **Medium** — Visible UI element with no function creates a broken-feeling experience. |
| **Evidence** | Button exists in DOM with no `onClick` handler beyond the default. Confirmed via accessibility snapshot: empty-text button with an SVG icon. |
| **Suspected root cause** | The button was placed as a design placeholder. No search logic, route, or component exists anywhere in the codebase. |

#### P2. Refresh button does not flush price cache

| Field | Detail |
|---|---|
| **Observed behavior** | Clicking the refresh icon (↻) in the header triggers a page refresh, but stale prices persist. The `PriceCache` table retains old values until the 60-second TTL expires naturally. |
| **Expected behavior** | User clicks refresh → fresh quotes are fetched from Yahoo/CoinGecko, bypassing the cache. |
| **Reproduction steps** | 1. Note a price on the dashboard. 2. Click the refresh icon. 3. Observe that prices do not change (unless 60s has elapsed since last fetch). |
| **Severity** | **Medium** — User explicitly requests fresh data but gets cached values. Misleading when market is moving. |
| **Evidence** | `RefreshButton.tsx` calls `router.refresh()` only. No call to invalidate `PriceCache` rows in the database. |
| **Suspected root cause** | Intentional simplification during initial build. The refresh action re-renders server components but doesn't touch the data layer. |

#### P3. Asset detail 404s for symbols in the other portfolio

| Field | Detail |
|---|---|
| **Observed behavior** | Navigating to `/assets/AAPL` while in Trust mode returns a Next.js 404 page (white background, "This page could not be found"). |
| **Expected behavior** | Either show a read-only asset detail (chart + news, no position stats), or display a message suggesting the user switch portfolios. |
| **Reproduction steps** | 1. Set portfolio to TRUST. 2. Navigate to `/assets/AAPL`. 3. See 404 page. |
| **Severity** | **Low** — Edge case. Users would typically navigate via the holdings table, which only shows current portfolio symbols. |
| **Evidence** | 404 page screenshot. The asset page calls `notFound()` when the symbol doesn't exist in the active portfolio's holdings. |

#### P4. CSV import has no row-level error reporting

| Field | Detail |
|---|---|
| **Observed behavior** | When importing CSV with bad data (wrong property name, missing columns), the import silently skips bad rows or fails entirely with a generic error. |
| **Expected behavior** | Show which rows failed, why, and how many succeeded. Allow partial import with a summary. |
| **Reproduction steps** | 1. Go to `/reporting`. 2. Click "Import CSV". 3. Paste CSV with a misspelled property name. 4. Submit — no specific feedback about which row failed. |
| **Severity** | **Low** — CSV import is a secondary data entry path. Manual statement entry works correctly. |

---

### 3. Enhancements

#### E1. Delete actions have no confirmation dialog

Holding and property delete buttons fire the server action immediately on click — no "Are you sure?" prompt. A misclick deletes data with no undo. Add a confirmation dialog using the existing `<Modal>` component.

**Affected routes:** `/holdings` (row delete icon), `/real-estate` (card delete icon)

#### E2. Sidebar does not highlight active state on sub-routes

When viewing `/assets/VOO` or `/properties/[id]`, no sidebar item is highlighted. These are logical sub-routes of Holdings and Real Estate respectively.

**Affected routes:** `/assets/[symbol]`, `/properties/[id]`

---

### 4. Open Questions

#### Q1. Fallback price strategy

Should the fallback price map be auto-populated from `PriceCache` (last known good price from a previous successful fetch) rather than a static hardcoded list? The current `SEEDED_FALLBACKS` map covers only ~20 tickers and doesn't adapt to user-added holdings.

**Decision needed:** Static list with broader coverage, or dynamic "last known good" from PriceCache, or both?

#### Q2. Stale price user notification

When Yahoo Finance is unreachable and the app falls back to cached or seed prices, should the UI display a warning banner or toast? Currently, stale data is shown silently — the only indicator is the SEED/NONE badge on the asset detail page, which most users won't see.

**Decision needed:** Silent fallback (current), persistent banner, dismissible toast, or badge on the dashboard hero?

---

## Passing Flows (no issues found)

These flows were tested and passed without findings:

| Flow | Route | Portfolio | Notes |
|------|-------|-----------|-------|
| Trust Dashboard | `/` | TRUST | $1.56M net worth, allocation donut with 4 slices, top movers |
| Holdings Table + Add Modal | `/holdings` | BOTH | Sorting, search, filter, add/edit modal all functional |
| Portfolio Toggle | any | BOTH | Animated pill, sidebar update, data refresh |
| Route Guards | `/real-estate` in PERSONAL | PERSONAL | Correctly redirects to `/` |
| Real Estate Page | `/real-estate` | TRUST | 3 property cards, KPIs, LTV bars, add/edit/delete icons |
| Reporting Page | `/reporting` | TRUST | 5 KPIs, bar chart, donut, add statement + CSV import modals |
| Asset Detail (VOO) | `/assets/VOO` | TRUST | TradingView chart, research brief, 6 news headlines |
| Property Detail | `/properties/[id]` | TRUST | Hero, KPIs, cash flow chart, statement drilldown |
| Net Worth History | `/net-worth` | TRUST | Stacked area chart, range selector, stat cards |
| Settings | `/settings` | BOTH | 4 provider status cards, API key guidance |
