# Deploying a staging copy (Vercel + Neon)

Staging is a separate copy of the app with its own database and secrets. Never point it at production data.
Everything below can be done in the dashboards; nothing here is Vercel- or Neon-specific in the code, so the same
build also runs on a VPS (see the end).

## 1. Database (Neon, Frankfurt)

1. Create a Neon project in **AWS Europe (Frankfurt)**, database name `lekz`.
2. Copy two connection strings from the dashboard:
   - **Pooled** (host contains `-pooler`): used by the running app.
   - **Direct** (no `-pooler`): used for migrations.
3. Both need `?sslmode=require` (Neon shows them that way).

## 2. Run the migrations once

```bash
DATABASE_URL='<direct connection string>' pnpm db:migrate
psql '<direct connection string>' -c '\dt'      # 12 tables, including users and transactions
```

After this, migrations run from GitHub Actions: pushing a migration to `main` migrates **staging**; production is a manual
run of the "Migrate database" workflow. Add the direct connection string as the `DATABASE_URL` secret of the GitHub
environments `staging` and `production` (Settings -> Environments).

## 3. Vercel project

1. Import the GitHub repository. Framework: Nuxt (detected). Build command and output are the defaults.
2. Set these environment variables (Production scope; use a separate Vercel project for a real production):

| Variable | Value |
|---|---|
| `DATABASE_URL` | the **pooled** Neon string |
| `DATABASE_POOL_MAX` | `3` (serverless: keep it small) |
| `AUTH_SECRET` | new random value: `openssl rand -base64 32` |
| `APP_URL` | the exact public URL, e.g. `https://lekz-staging.vercel.app` (no trailing slash) |
| `CRON_SECRET` | new random value; Vercel Cron sends it as `Authorization: Bearer ...` |
| `NITRO_PRESET` | `vercel` (optional, it is detected) |

3. Deploy. `vercel.json` registers two cron jobs: recurring transactions daily at 04:00 UTC and tombstone purge weekly.
   (Vercel's free plan allows daily crons.)

Important: sign-in is bound to `APP_URL`. Open the app at exactly that address. Vercel's per-branch preview URLs are
different origins and will fail sign-in unless you give them their own `APP_URL`.

## 4. Smoke test (about 10 minutes)

On a phone, open the URL in Safari and Chrome:

- [ ] Sign up with an income; you land on the home screen. Reload: still signed in.
- [ ] Add `kafe 300`; it appears with the right category.
- [ ] Add to the home screen (Share -> Add to Home Screen). The icon shows; it opens full screen.
- [ ] Airplane mode, add an entry, reopen the app: it still opens and shows the entry with "1 pending".
      Turn the connection back on: the badge clears.
- [ ] Invite a second person (Settings -> Members): sign up through the link on another device; they see the shared data
      but not your private wallet or private transactions.
- [ ] Reports, budgets, rates and recurring pages load.
- [ ] `curl -H "Authorization: Bearer $CRON_SECRET" https://<url>/api/cron/recurring` returns `{"generated":0}`.

## Running on a VPS instead

```bash
docker build -t lekz .
docker run -p 3000:3000 \
  -e DATABASE_URL=... -e AUTH_SECRET=... -e APP_URL=https://your.domain -e CRON_SECRET=... lekz
```

Run migrations from CI or your machine (`pnpm db:migrate`), and call the two `/api/cron/*` endpoints from a system cron
with the same `Authorization: Bearer` header. Put a TLS-terminating reverse proxy (Caddy, nginx) in front.
