# Kore

A single fitness coach's platform: sell programmes (Stripe), deliver purchase-gated video (Mux), and manage all site content from a self-serve Payload admin — no developer required.

**Stack:** Next.js 16 (App Router) · React 19 · Payload CMS 3.86 + PostgreSQL (Neon) · Tailwind CSS v4 + shadcn/ui · Stripe 22 · Mux · Resend · S3-compatible storage (Supabase dev / R2 prod) · Sentry · Vitest. **Package manager: `pnpm` only.**

## Layout

| Path             | What it holds                                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `app/(app)/`     | Public pages, dashboard, loading/error/not-found states                                                          |
| `app/api/`       | Thin handlers: Stripe + Mux webhooks, playback tokens, uploads                                                   |
| `app/(payload)/` | Payload admin + REST/GraphQL API mount                                                                           |
| `cms/`           | Payload config: `collections/`, `globals/`, `blocks/`, `access/`                                                 |
| `features/`      | Domain logic: billing, video, pages, programmes, enquiries                                                       |
| `components/`    | Shared components; `components/ui/` = primitives                                                                 |
| `lib/`           | `auth/`, `mux/`, `stripe/` (server-only SDK singletons)                                                          |
| `scripts/`       | Seed entrypoint; cached-id provisioning for seed videos (`seed:videos`) and images; data in `scripts/seed/data/` |
| `migrations/`    | Generated Payload migrations — never hand-edit                                                                   |
| `memory-bank/`   | Living project documentation                                                                                     |

Conventions: block config in `cms/blocks/` with renderers in `features/pages/components/blocks/`; business logic in `features/` and Server Actions, never in CMS config or components; public reads go through the shared `publicRead` access helper. Full file-placement rules: `.clinerules/00-architecture.md`.

## Quick start

Requires Node 22+, pnpm, and a PostgreSQL database.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm seed:videos             # one-off: provision demo workout videos in Mux (idempotent)
pnpm seed                    # populate demo content + accounts (never uploads to Mux)
pnpm dev                     # http://localhost:3000 — admin at /admin
```

**Demo login** (password `Password123!` for every seed account):

| Role     | Email             |
| -------- | ----------------- |
| Admin    | `admin@kore.demo` |
| Coach    | `coach@kore.demo` |
| Customer | `sam@kore.demo`   |

Demo customers already own purchased programmes — `sam@kore.demo` is mid-programme with tracked progress, so the member dashboard has real content without a live checkout.

In demo mode (`DEMO_MODE=true` + `NEXT_PUBLIC_DEMO_MODE=true`), the login page also offers **one-click "Log in as Admin / Coach / Customer" buttons** for these seed accounts. Everything else is strictly read-only.

### Demo deployment (read-only by construction)

Demo mode provides a safe, read-only version of the platform for demonstration purposes. When enabled (`DEMO_MODE=true`):

- All content can be viewed but not modified
- Admin interface shows data but prevents changes
- No real payments, emails, or video uploads occur

**For technical deployment:** See `memory-bank/techContext.md` for detailed setup instructions including database role configuration and credential requirements.

### Environment variables

| Group   | Keys                                                                                                                                |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Payload | `PAYLOAD_SECRET`, `DATABASE_URL`, `DATABASE_URL_MIGRATE` (deploys/migrations only), `DEMO_MODE`, `PAYLOAD_DB_PUSH` (local dev only) |
| Preview | `PREVIEW_SECRET` (Draft Preview / Live Preview; unset disables it)                                                                  |
| Stripe  | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`                                                  |
| Media   | `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_ENDPOINT`, `S3_REGION`, `S3_FORCE_PATH_STYLE`                          |
| Email   | `RESEND_API_KEY`, `EMAIL_FROM_ADDRESS`                                                                                              |
| Mux     | `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET`                           |
| Sentry  | `SENTRY_AUTH_TOKEN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ENABLED`                                                                     |
| Site    | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DEMO_MODE` (cosmetic demo banner only)                                                         |

## Commands

```bash
pnpm dev                # dev server
pnpm build / start      # production build / serve
pnpm lint / lint:fix
pnpm test                    # Vitest single run (watch: pnpm test:watch)
pnpm exec tsc --noEmit  # type check (same command CI runs)
pnpm seed               # seed demo content (reads .env.local; never uploads to Mux)
pnpm seed:videos        # one-off: provision demo workout videos in Mux (idempotent)
```

`pnpm seed:videos` reads `.env.local` and needs only Mux API credentials — `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET`. It talks to the Mux API directly (no database, S3, Stripe, or Resend, and no `MUX_SIGNING_*`/`MUX_WEBHOOK_SECRET` — those are runtime app concerns). It uploads the local MP4s in `scripts/seed/assets/`, waits for encode, and caches the ids back into `scripts/seed/data/videos.ts`; re-runs reuse existing assets. Refuses to run when `NODE_ENV=production`.

After any Payload schema change — never hand-edit `payload-types.ts`, `migrations/**`, or `app/(payload)/admin/importMap.js`:

```bash
pnpm generate:types
pnpm migrate:create
pnpm migrate
```

## Integrations

Webhook handlers are idempotent; entitlements and processing state are decided server-side only.

| Route                      | Purpose                                                   |
| -------------------------- | --------------------------------------------------------- |
| `POST /api/stripe/webhook` | Stripe events → purchase records and entitlements         |
| `POST /api/mux/webhook`    | Mux asset state machine (safe upload + replace flow)      |
| `GET /api/mux/playback`    | Signed playback token after server-side entitlement check |
| `POST /api/mux/upload`     | Mux direct uploads (staff only; admin video field)        |

Forward webhooks locally with the Stripe/Mux CLIs. Purchase confirmation email (Resend) and Sentry are inert without real credentials — keep `SENTRY_ENABLED=false` in dev and CI.

## Live Preview

Set `PREVIEW_SECRET` (any random string) to enable the admin **Preview** / **Live Preview** for Pages; unset disables it. Opening a page's preview loads `/api/preview`, which verifies the secret, requires an admin/coach session, enables draft mode, and redirects to the real page.

Server-side preview updates when a document is **saved** (draft save, autosave, or publish) — not on every keystroke — so it feels slower than client-side Live Preview by design; that is Payload's recommended App Router approach. Responsiveness comes from autosave (`versions.drafts.autosave.interval`, `375ms` on Pages — Payload's documented example). Draft mode is per browser session: the public site shows drafts in that browser until you close it or visit `/api/exit-preview` (the on-page banner links there).

## CI & testing

GitHub Actions runs lint, type-check, tests, and a production build (PostgreSQL 16). CI env mirrors `.env.example` in `.github/workflows/ci.yml`. Tests are co-located `*.test.ts` files run by Vitest in Node.

## Documentation

Living project docs live in [`memory-bank/`](./memory-bank): project brief, product context, system patterns, tech context, active context, and progress.
