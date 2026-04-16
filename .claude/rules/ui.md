# UI Rules

- Dark mode first. Canvas background `#0A0B0D`. Never use white backgrounds in app chrome.
- Use the established accent palette: champagne `#C9A96E` for primary actions and highlights, sage `#5FB98F` for gains, terracotta `#E27D60` for losses.
- Display typography uses Instrument Serif (`font-display`). Body text uses Geist (`font-sans`). Numbers use JetBrains Mono (`font-mono`).
- All currency display must use `formatCurrency()` from `src/lib/utils.ts`. Never use `Intl.NumberFormat` with `notation: "compact"` — it causes hydration mismatches.
- Recharts components must always be wrapped in a `"use client"` component. Never import Recharts in a server component file.
- TradingView symbol mapping lives in `src/app/assets/[symbol]/page.tsx`. When adding new tickers, check if they need AMEX or NYSE prefix instead of the NASDAQ default.
- Cards use the `<Card>` / `<CardHeader>` / `<CardBody>` components from `src/components/ui/Card.tsx`. Keep the hairline border and rounded corner conventions.
- Prefer Radix UI primitives for interactive elements (dialogs, selects, dropdowns). Do not add new UI libraries without discussion.
