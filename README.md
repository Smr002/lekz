# lekz

Personal and family money management for Albanian users (ALL, EUR, USD). Offline-first PWA.
Project rules are in [AGENTS.md](AGENTS.md). The database and sync design is in [docs/schema.md](docs/schema.md).

## Setup

```bash
cp .env.example .env        # fill in the values, DATABASE_URL points to your dev Postgres
pnpm install
pnpm dev
```

Set `APP_URL` to the public site URL in production. Lekz uses it for authentication, the canonical homepage URL, and the sitemap.

## Features

Auth (email and password), households with roles, invitations by link, wallets (shared and private), categories,
free-text entry ("kafe 300"), offline-first transactions with sync, monthly reports, budgets, recurring transactions,
manual exchange rates with converted totals. Albanian first, English second. iPhone-style PWA.

## Deploying

See [docs/deploy.md](docs/deploy.md) for Neon + Vercel, the smoke-test checklist and the VPS route.

## Scheduled jobs

Recurring transactions are also created when a member syncs. To create them for everyone on a schedule, set `CRON_SECRET`
(32+ characters) and call `GET /api/cron/recurring` with `Authorization: Bearer <CRON_SECRET>` once a day, for example
from Vercel Cron or a system cron on a VPS. Also call `GET /api/cron/purge` (same header) weekly to remove old deletion records.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` / `pnpm build` | Run / build the app |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Checks run in CI |
| `pnpm db:generate` / `pnpm db:migrate` | Create / apply migrations (never run at request time) |

## Layout

```
app/        UI: pages, components, composables, stores; db/ (Dexie repositories), sync/ (sync engine)
shared/     Code used by client and server: constants, zod schemas, types, money, parser, authorization
server/     api/ (thin routes) -> services/ (logic) -> repositories/ (Drizzle); db/ (client.ts, schema, migrations)
i18n/       sq.json (default), en.json
tests/      Mirrors shared/ and server/
```
