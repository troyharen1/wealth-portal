# Business Rules

Financial logic and assumptions used throughout Wealth Portal.

## Portfolio Modes

| Mode | Accounts | Real Estate | Reporting |
|------|----------|-------------|-----------|
| PERSONAL | Taxable, 401(k), Roth IRA, Crypto, Cash | No | No |
| TRUST | Trust Brokerage, Trust Cash, Crypto | Yes | Yes |

## Holdings Calculations

- **Market Value** = `quantity * currentPrice`
- **Unrealized Gain** = `marketValue - (quantity * avgCost)`
- **Unrealized Gain %** = `unrealizedGain / (quantity * avgCost) * 100`
- **Day Change** = `marketValue * (changePct / 100)` (where `changePct` comes from the quote provider)
- **Cost Basis** = `quantity * avgCost` (per holding)

## Real Estate Calculations

- **Equity** = `marketValue - debtBalance`
- **LTV** = `debtBalance / marketValue * 100`
- **Gross Yield** = `(monthlyRent * 12) / marketValue * 100`
- **Annual Rent** = `monthlyRent * 12`

## Cash Flow / Reporting

- **NOI (Net Operating Income)** = `totalIncome - operatingExpenses` (excludes debt service)
- **Debt Service** = Lines matching regex `/debt|mortgage|interest|principal/i` in the expense category
- **Net Cash Flow** = `NOI - debtService`
- **Cap Rate** = `NOI / marketValue * 100`
- **Operating Expenses** = All expense lines that are NOT debt service

## Net Worth

- **Total Net Worth** = `liquidValue + realEstateEquity + cashValue`
- **Liquid Value** = Sum of all non-cash, non-real-estate holding market values
- **Real Estate Value** = Sum of all property `marketValue - debtBalance`
- **Cash Value** = Sum of all CASH-kind holdings

## Quote Providers

- **Equities:** Yahoo Finance unofficial API, 60-second PriceCache TTL, seeded fallback prices if fetch fails
- **Crypto:** CoinGecko free API, same cache/fallback pattern
- **Chart:** TradingView embed widget (no API key, CDN-loaded)

## AI Research

- **Provider:** Claude API (claude-opus-4-6) via `@anthropic-ai/sdk`
- **Cache:** ResearchSummary model, 24-hour TTL
- **Fallback:** Curated mock briefs for AAPL, NVDA, BTC; generic mock for unknown symbols
- **Output:** narrative, bullCase[], bearCase[], catalysts[], risks[], sentiment

## Assumptions

- Single user, no authentication
- All currency is USD
- Cost basis method: average cost (no lot-level tracking yet)
- Income statement periods are monthly
- Net worth snapshots are point-in-time daily records
