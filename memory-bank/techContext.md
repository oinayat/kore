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
- S3-compatible storage: Supabase (dev), Cloudflare R2 (prod)
- Vitest 4 (Node)

## Commands

- `pnpm dev`
- `pnpm build`
- `pnpm start`
- `pnpm lint`
- `pnpm lint:fix`
- `pnpm test`
- `pnpm generate:types`
- `pnpm migrate:create`
- `pnpm migrate`
- `pnpm seed`

After Payload schema changes:

```
pnpm generate:types
pnpm migrate:create
```

## Technical Constraints

- Next.js 16: consult `node_modules/next/dist/docs/` before implementing Next.js features.
- Use `pnpm` exclusively.
- Never manually edit generated files:
  - `payload-types.ts`
  - `migrations/**`
  - `app/(payload)/admin/importMap.js`
- ESLint uses flat config with `eslint-config-next`.
- Generated files are excluded from lint/Prettier.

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
