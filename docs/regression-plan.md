# Regression Coverage Plan

Prioritized list of business-critical user flows, ranked by impact and risk. Use this plan as a checklist after any significant code change.

---

## Priority 1 — Must-test (every change)

These flows touch the core financial data path. A bug here shows wrong money numbers to the user.

### F1. Dashboard Net Worth Display
- **Route:** `/` (both PERSONAL and TRUST)
- **What to verify:** Hero net worth number, day change, 1W/1M/YTD stats, liquid/real estate/cost basis cards
- **Why critical:** Most visible number in the app. Aggregates all holdings, properties, and accounts.
- **Known risk:** Depends on quote provider returning non-zero prices for every held symbol (see Defect #1)
- **Test both modes:** PERSONAL (no real estate) and TRUST (includes real estate + properties)

### F2. Holdings Table — Data Accuracy
- **Route:** `/holdings`
- **What to verify:** Each row shows correct price, market value, unrealized gain, day change. KPI cards (Total Value, Cost Basis, Unrealized Gain) match row sums.
- **Why critical:** Core portfolio tracking feature. Wrong prices cascade to dashboard, allocation, and net worth.
- **Known risk:** Symbols not in `SEEDED_FALLBACKS` show $0 when Yahoo is down. Hyphenated symbols (BRK-B) don't match fallback map.

### F3. Portfolio Toggle + Context Isolation
- **Route:** any
- **What to verify:** Clicking PERSONAL/FAMILY TRUST switches the pill, sidebar nav items update, page data refreshes with correct portfolio. Trust-only routes (`/real-estate`, `/reporting`) redirect to `/` when PERSONAL.
- **Why critical:** Wrong portfolio context shows wrong data everywhere.
- **How to test:** Toggle on dashboard, verify sidebar, then navigate to `/real-estate` in Personal (should redirect).

### F4. Quote Provider Fallback Chain
- **Route:** Dashboard, Holdings, Asset Detail
- **What to verify:** Prices load from Yahoo/CoinGecko, fall back to PriceCache, then to SEEDED_FALLBACKS. Zero should only appear for CASH-kind holdings.
- **Why critical:** If fallback chain breaks, all financial calculations are wrong.
- **How to test:** Check the SEED/LIVE/NONE badge on asset detail pages. NONE = broken.

---

## Priority 2 — Test on related changes

These flows are important but less likely to regress from unrelated changes.

### F5. Add / Edit / Delete Holding
- **Route:** `/holdings` → Add Holding modal
- **What to verify:** Modal opens, all fields render, form submits, new holding appears in table, edit pre-fills values, delete removes row.
- **Why critical:** Primary data entry flow. Broken CRUD = broken portfolio.
- **After change to:** `actions.ts` (saveHolding/deleteHolding), `HoldingFormModal.tsx`, `HoldingsClient.tsx`, Prisma schema

### F6. Real Estate Cards + Property CRUD
- **Route:** `/real-estate` → Add Property modal
- **What to verify:** Property cards show correct equity/LTV/yield. Add/edit/delete work. Cards link to property detail.
- **After change to:** `actions.ts` (saveProperty/deleteProperty), `RealEstateClient.tsx`, `PropertyFormModal.tsx`

### F7. Income Statement Entry + CSV Import
- **Route:** `/reporting` → Add Statement modal, Import CSV modal
- **What to verify:** Statement form creates income/expense lines. CSV import parses correctly and matches property names. KPI cards and charts update after import.
- **After change to:** `actions.ts` (saveIncomeStatement/importIncomeStatementsCsv), `IncomeStatementModal.tsx`, `CsvImportModal.tsx`, `cashflow.ts`

### F8. Asset Detail Page
- **Route:** `/assets/[symbol]`
- **What to verify:** Hero stats, TradingView chart loads (correct exchange prefix), research brief renders, news feed populates.
- **Known risk:** TradingView symbol mapping — new tickers may need AMEX/NYSE prefix. BRK-B broken (Defect #2).
- **After change to:** `assets/[symbol]/page.tsx`, `TradingViewWidget.tsx`, `providers/quotes.ts`, `providers/research.ts`, `providers/news.ts`

### F9. Property Detail Page
- **Route:** `/properties/[id]`
- **What to verify:** Hero stats (market value, debt, equity, LTV), KPI cards (rent, yield, NOI, cap rate), cash flow chart renders, income statement history shows line items.
- **After change to:** `properties/[id]/page.tsx`, `PropertyCashflowChart.tsx`, `cashflow.ts`

---

## Priority 3 — Test periodically

### F10. Net Worth History Chart
- **Route:** `/net-worth`
- **What to verify:** Stacked area chart renders, range buttons filter data, current/start/change cards are consistent.
- **After change to:** `NetWorthHistoryClient.tsx`, net worth snapshot seeding

### F11. Allocation Donut
- **Route:** `/` (dashboard)
- **What to verify:** Donut slices + percentages match the actual portfolio composition. Trust should include Real Estate slice.
- **After change to:** `AllocationDonut.tsx`, `getPortfolioSummary()`

### F12. Reporting Charts
- **Route:** `/reporting`
- **What to verify:** Monthly bar chart shows correct income/expense per month. Expense breakdown donut renders. Per-property rollup table matches KPI cards.
- **After change to:** `ReportingClient.tsx`, `cashflow.ts`

### F13. Settings Page
- **Route:** `/settings`
- **What to verify:** 4 status cards render. ANTHROPIC_API_KEY status is accurate.
- **Frequency:** Only when provider config changes.

---

## Cross-cutting Concerns (check with any UI change)

| Concern | What to check |
|---------|---------------|
| **Hydration** | No "Text content did not match" console errors. Especially after touching `formatCurrency`, `formatPct`, or any server-rendered number. |
| **Recharts SSR** | Never import Recharts in a server component. Any new chart must be in a `"use client"` file. |
| **Dark mode consistency** | No white backgrounds leaking through. Check modals, dropdowns, tooltips. |
| **TradingView symbol mapping** | When adding new equity symbols, verify the exchange prefix (AMEX for ETFs, NYSE for blue chips, NASDAQ default). |
| **Cookie persistence** | Portfolio toggle should persist across page reloads. Clear cookies and verify default behavior. |

---

## Known Defects to Retest After Fix

| # | Summary | Affected flows |
|---|---------|---------------|
| 1 | Equity $0 when symbol not in fallback map | F1, F2, F4 |
| 2 | BRK-B: quote lookup `-` vs `_`, TradingView exchange | F2, F4, F8 |
| 3 | Dashboard net worth incorrect (downstream of #1) | F1 |
