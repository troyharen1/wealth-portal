# Workflow Rules

- All data mutations go through server actions in `src/app/actions.ts`. Validate inputs with Zod schemas defined in that file.
- Portfolio context is cookie-based (`active_portfolio` cookie). Read with `getActivePortfolio()`, write with `setActivePortfolio()`. After switching, call `revalidatePath("/")`.
- Trust-only routes (`/real-estate`, `/reporting`, `/properties/[id]`) must redirect to `/` if the active portfolio is PERSONAL.
- Provider layer (`src/lib/providers/`) must always have a mock fallback. Never let a missing API key or failed fetch crash a page.
- When adding a new Prisma model or changing `schema.prisma`, run `npm run db:generate` then `npm run db:push`. Update `prisma/seed.ts` if the new model needs demo data.
- SQLite has no enum support. Define constants in `src/lib/enums.ts` and use `String` fields in Prisma. Validate with Zod in server actions.
- Keep `docs/backlog.md` updated when discovering defects, skipped features, or open questions during development.
- Never commit `.env.local`, `prisma/dev.db`, `data/private/`, or `CLAUDE.local.md`.
