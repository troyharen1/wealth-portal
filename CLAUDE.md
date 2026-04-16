# Wealth Portal

Single-user net worth tracking app with a "family office portal" aesthetic. Two portfolio modes: **Personal** (equities, crypto, retirement, cash) and **Family Trust** (equities, crypto, real estate, rental income/expenses, cash).

## Tech Stack

- **Framework:** Next.js 14 (App Router) + React 18 + TypeScript
- **Styling:** Tailwind CSS v3 + custom design tokens (`tailwind.config.ts`, `globals.css`)
- **Database:** SQLite via Prisma ORM (`prisma/dev.db`)
- **Charts:** Recharts (area, bar, pie) + TradingView embed widgets
- **UI primitives:** Radix UI + Framer Motion
- **Validation:** Zod (server actions)

## Commands

```bash
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run db:generate  # Regenerate Prisma client
npm run db:push      # Push schema changes to SQLite
npm run db:seed      # Seed with realistic demo data
```

## Working Style

- Dark mode first. Premium finance dashboard aesthetic.
- Be conservative with changes — avoid breaking working screens.
- Prefer editing existing files over creating new ones unless a clear separation is needed.
- Every Recharts usage must be inside a `"use client"` component (SSR crash otherwise).
- Provider layer (`src/lib/providers/`) must always degrade gracefully to mock data.
- Use server actions (`src/app/actions.ts`) for all mutations. Validate with Zod.
- Portfolio context is cookie-based (`active_portfolio`). Toggle uses `switchPortfolio()` + `router.refresh()`.

## Testing Expectations

- No test framework is wired yet. When tests are added, place them in `/tests/`.
- Regression test logs go in `docs/regression-findings.md` (manual for now).
- Before shipping a change, visually verify the affected route in the browser.
- Known fragile areas: hydration (formatCurrency compact mode), Recharts in server components, TradingView symbol mapping.

## Handling Ambiguous Requirements

- If a requirement is unclear, add it to `docs/backlog.md` under "Questions / Ambiguities" rather than guessing.
- For financial calculations (gain, NOI, cap rate), document the formula in `docs/business-rules.md`.
- When in doubt between two UI approaches, prefer the simpler one and note the alternative in the backlog.

## Project Structure

```
/CLAUDE.md              # Shared project instructions (this file)
/CLAUDE.local.md        # Local-only private notes (gitignored)
/.claude/rules/         # Claude Code rule files (testing, ui, workflow)
/docs/                  # Documentation
  backlog.md            # Defects, enhancements, questions
  regression-findings.md # Manual test logs
  business-rules.md     # Financial logic and assumptions
/tests/                 # Future test files
  regression/           # Regression test cases
/data/                  # Data files
  private/              # Private holdings/spreadsheets (gitignored)
  sample/               # Sample CSVs, demo exports
/src/                   # Application code
  app/                  # Next.js App Router pages + server actions
  components/           # React components by domain
  lib/                  # Shared utilities, providers, reporting logic
/prisma/                # Schema + seed data
```

## Key App Structure

```
src/app/
  actions.ts            # All server actions (CRUD, CSV import, portfolio switch)
  holdings/             # Holdings table
  real-estate/          # Property cards (Trust only)
  reporting/            # Income reporting + charts (Trust only)
  assets/[symbol]/      # Asset detail (TradingView + AI brief)
  properties/[id]/      # Property detail (cash flow drilldown)
  net-worth/            # Net worth history chart
  settings/             # Provider status + API key config

src/lib/
  prisma.ts             # PrismaClient singleton
  enums.ts              # Constants + label maps (SQLite has no enums)
  utils.ts              # cn(), formatCurrency(), formatPct(), formatDate()
  portfolio-context.ts  # Cookie-based active portfolio (PERSONAL | TRUST)
  providers/            # quotes.ts, news.ts, research.ts
  reporting/            # portfolio.ts, cashflow.ts
```

## Design System

- **Canvas:** `#0A0B0D`, **Hairline borders:** `#1F2228`
- **Champagne accent:** `#C9A96E`, **Gain:** `#5FB98F`, **Loss:** `#E27D60`
- **Typography:** Instrument Serif (display), Geist (body), JetBrains Mono (numbers)
- **Currency formatting:** Manual `K`/`M`/`B` suffixes — not `Intl.NumberFormat` compact (hydration mismatch)

## Environment Variables

Optional — the app works without them using mock/fallback data:

```
ANTHROPIC_API_KEY=sk-...   # Enables Claude-generated research briefs (model: claude-opus-4-6)
```
