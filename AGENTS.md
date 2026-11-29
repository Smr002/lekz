# AGENTS.md

## Product

Personal and family money-management PWA for Albanian users (ALL + EUR + USD).
Albanian-first, offline-first, fast entry (free-text like "kafe 300").
Supports shared household wallets, private personal wallets, roles
(admin / member / viewer) and per-transaction privacy.
Planned later: debts ledger, event budgets, fiscal QR receipt scanning,
voice entry. Do NOT build these unless asked.

## Stack

- Nuxt (SPA mode, ssr: false), TypeScript strict
- Nitro server routes for the API
- PostgreSQL (plain, no Supabase) with Drizzle ORM and migrations
- better-auth for authentication and sessions
- Pinia, Dexie.js (offline), @vite-pwa/nuxt, @nuxtjs/i18n
- zod for validation, Vitest for tests
- Authorization enforced in the backend (household membership checks).
  Postgres RLS is optional, only as an extra safety net.

## Environments and portability

- Environments: development (local, Postgres in local), production.
- Each environment has its own database and secrets. Never test on production.
- All config comes from env vars (DATABASE_URL, AUTH_SECRET, APP_URL, NITRO_PRESET).
  No hardcoded values. Keep `.env.example` with names only, never real values.
- Start: Vercel + Neon (Frankfurt region). Must stay portable to a VPS with Docker.
- Use standard Postgres only. No Neon- or Vercel-specific features
  (no KV, Blob, Edge Config).
- DB driver is selected in a single file: `server/db/client.ts`.
- Migrations run from CI or locally (`drizzle-kit migrate`), never at request time.
- Provide a Dockerfile for the VPS image. Local dev uses any Postgres via DATABASE_URL
  (no docker-compose).

## How we work (IMPORTANT)

1. Ask before assuming. If something is unclear, ambiguous, or has more than
   one reasonable approach, STOP and ask. Group questions (max ~5) and give
   your recommended answer for each.
2. Work in phases and wait for my explicit "go" between phases:
   - Phase 1: Database design (discussion only, no app code)
   - Phase 2: Project structure and conventions
   - Phase 3: Core features, one at a time
3. Before writing code, summarize the plan in a few lines and wait for approval.
4. Explain trade-offs briefly. Prefer the simplest design that will not need
   a refactor later.
5. Never add features, dependencies or abstractions I did not ask for.

## Code quality rules

- Clean, readable, self-explanatory code. Clear names over comments.
- Small single-responsibility components, max ~150 lines.
- Business logic lives in composables (useTransactions, useBudget, ...),
  never in components. Components only render and emit events.
- Pinia stores for shared state. Dexie access isolated in a repository layer.
- Server code split into: routes (thin) -> services (business logic) ->
  repositories (DB access).
- Strict TypeScript, no `any`. Shared types and zod schemas in one place,
  reused by client and server.
- Money is stored as integer minor units, never floats.
- No duplicated logic. No magic numbers or strings: use constants/enums.
- All user-facing text through i18n keys (Albanian default, English secondary).
- Validate all input at boundaries. Handle errors explicitly, no silent catches.
- Write tests for pure logic: free-text parser, budget calculations,
  sync, authorization.
- Consistent naming and folder structure. Follow existing conventions.

## Git

- Small, focused commits with clear messages and i make the commits, you give me only the commit mssgs.
- Do not commit secrets, `.env` files or generated build output.
