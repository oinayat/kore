# Tech Context

## Stack

- Next.js 16 (App Router), React 19
- Tailwind CSS v4, shadcn/ui (base-maia / Base UI)
- Payload CMS 3.86, PostgreSQL (Neon)
- TypeScript 5
- Server Actions
- React Hook Form, Zod v4
- Stripe 22
- Mux
- Resend
- Sentry (`@sentry/nextjs`, opt-in via `SENTRY_ENABLED`)
- S3-compatible storage: Supabase (dev), Cloudflare R2 (prod)
- Vitest 4 (Node)

## Commands

- `pnpm dev`
- `pnpm build`
- `pnpm start`
- `pnpm lint`
- `pnpm lint:fix`
- `pnpm test`
- `pnpm test:watch`
- `pnpm exec tsc --noEmit`
- `pnpm generate:types`
- `pnpm migrate:create`
- `pnpm migrate`
- `pnpm seed`
- `pnpm seed:videos`

`pnpm seed` is dev-only (refuses `NODE_ENV=production`); it resets all content except `media`, which survives reseeds. Videos and images attach by reference from cached ids: `pnpm seed:videos` provisions Mux assets once (idempotent; needs only `MUX_TOKEN_ID` + `MUX_TOKEN_SECRET`). Testimonial images are external randomuser.me URLs — never media uploads.

After Payload schema changes:

```
pnpm generate:types
pnpm migrate:create
```

Migrations are applied by CI/deploy only (`payload migrate` in GitHub Actions and on the production Vercel deploy). Local dev schema push is opt-in via `PAYLOAD_DB_PUSH=true` (in `.env.local`) and hard-blocked whenever `VERCEL` is set — so demo, preview, and production never push. Never run `pnpm migrate` locally.

## Technical Constraints

- Use `pnpm` exclusively.
- Server Actions are configured in `next.config.ts` with allowed origins (`localhost:3000`, `127.0.0.1:3000`) and a `2mb` body size limit.
- Never manually edit generated files:
  - `payload-types.ts`
  - `migrations/**`
  - `app/(payload)/admin/importMap.js`
- ESLint uses flat config with `eslint-config-next`.
- Generated files are excluded from lint/Prettier.

## Tooling

- Workspace skills (Payload, Stripe, Supabase/Postgres, component-migration) live in `.cline/skills/`.

## Styling

- Tailwind v4.
- Semantic design tokens are defined in `app/(app)/styles/base.css`.
- Application styles are loaded through `app/(app)/styles/globals.css`.
- Payload admin styling is scoped through `.twp` in `app/(payload)/custom.scss`.
- UI primitives are in `components/ui/`.

## CI / CD

- GitHub Actions `ci.yml` runs lint, type-check, tests, and migration validation against a disposable PostgreSQL 16 (push mode locally; `payload migrate` in CI only).
- Production deploys from Vercel's Git integration: `vercel.json` and `deploy.yml` were both removed, so `vercel-build` is the deploy script and `.github/workflows/` holds only `ci.yml`. `vercel-build` runs `payload migrate` only when `VERCEL_ENV=production`.
- Production cannot run Drizzle schema push: `payload.config.ts` sets `push: false` whenever `VERCEL` is set, and Payload's own adapter additionally requires `NODE_ENV !== 'production'`. The `dev`/`-1` row in `payload_migrations` is written solely by `pushDevSchema`, and the migration runner ignores `batch = -1`.
- Build-time env for the Vercel build comes from the linked Vercel project environment (dashboard).
- CI provides fallback values for S3, Mux, Resend, and Sentry.
