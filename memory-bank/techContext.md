# Tech Context

## Stack

- Next.js 16 (App Router), React 19
- Tailwind CSS v4, shadcn/ui (base-maia / Base UI)
- Payload CMS 3.86, PostgreSQL (Neon)
- TypeScript 5
- TanStack Query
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

`pnpm seed` is dev-only (refuses `NODE_ENV=production`); it resets all content except `media`, which survives reseeds. Videos attach by reference from ids in `scripts/seed/data/videos.ts`; `pnpm seed:videos` provisions them once (idempotent — reuses assets via passthrough markers) and needs only `MUX_TOKEN_ID` + `MUX_TOKEN_SECRET`. Seed images use the same cached-id pattern: UI-purpose slots in `scripts/seed/data/media.ts` (e.g. `homepageHero`), uploaded from `scripts/seed/assets/` only when no valid id is cached. Testimonial images are external randomuser.me URLs — never media uploads.

After Payload schema changes:

```
pnpm generate:types
pnpm migrate:create
```

Migrations are applied by CI only (`payload migrate` in GitHub Actions); local dev uses the postgres adapter's default push mode — never run `pnpm migrate` locally.

## Technical Constraints

- Next.js 16: consult `node_modules/next/dist/docs/` before implementing Next.js features.
- Use `pnpm` exclusively.
- Server Actions are configured in `next.config.ts` with allowed origins (`localhost:3000`, `127.0.0.1:3000`) and a `2mb` body size limit.
- Never manually edit generated files:
  - `payload-types.ts`
  - `migrations/**`
  - `app/(payload)/admin/importMap.js`
- ESLint uses flat config with `eslint-config-next`.
- Generated files are excluded from lint/Prettier.

## Tooling

- Workspace skills (Stripe, Supabase, Supabase Postgres best practices) live in `.cline/skills/`.

## Styling

- Tailwind v4.
- Semantic design tokens are defined in `app/(app)/styles/base.css`.
- Application styles are loaded through `app/(app)/styles/globals.css`.
- Payload admin styling is scoped through `.twp` in `app/(payload)/custom.scss`.
- UI primitives are in `components/ui/`.

## CI

- GitHub Actions runs lint, type-check, tests, and production build.
- CI build uses PostgreSQL 16.
- `.env.example` and `.github/workflows/ci.yml` contain the required CI environment configuration.
- CI provides fallback values for S3, Mux, Resend, and Sentry.
