# lekz

Personal and family money management for Albanian users (ALL, EUR, USD). Offline-first PWA.
Project rules are in [AGENTS.md](AGENTS.md). The database and sync design is in [docs/schema.md](docs/schema.md).

## Setup

```bash
cp .env.example .env        # fill in the values, DATABASE_URL points to your dev Postgres
pnpm install
pnpm dev
```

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
