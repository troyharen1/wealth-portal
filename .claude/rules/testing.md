# Testing Rules

- No test framework is configured yet. When one is added, use Vitest (aligns with the Vite ecosystem Next.js uses internally).
- Place unit tests in `/tests/` mirroring the source path (e.g., `tests/lib/utils.test.ts`).
- Place regression test cases in `/tests/regression/`.
- Log manual regression results in `docs/regression-findings.md` with date, flow, result, and notes.
- After any change to `formatCurrency`, `getPortfolioSummary`, or `getCashflowReport`, visually verify the affected page — these are the most hydration/calculation-sensitive functions.
- Never skip visual verification of a page after editing a server component that renders currency or chart data.
- Test both PERSONAL and TRUST portfolio modes when changes touch shared components (Dashboard, Holdings, Header, Sidebar).
