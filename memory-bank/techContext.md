# Tech Context: Move Over

**Stack**: Next.js 16.2.12, Payload CMS 3.86.0, React 19.2.4, TypeScript 5 (strict), pnpm, PostgreSQL, Tailwind CSS v4, shadcn/ui (base-lyra, taupe, hugeicons), Zod v4, React Hook Form, TanStack Query, Stripe ^22.4.0.

**Configuration**:

- **Next.js**: `withPayload` integration; route groups `app/(app)/` (public/auth), `app/(payload)/` (CMS admin).
- **TypeScript**: `strict: true`, `noEmit: true`, path aliases `@/*`, `@payload-config`.
- **Payload**: Lexical rich text, PostgreSQL adapter, Sharp image processing, 11 collections, types generated to `payload-types.ts` (730 lines).
- **Styling**: Tailwind v4, OKLCH colors, dark mode, Geist/JetBrains fonts.
- **Forms**: RHF + Zod v4 (shared schemas), `useActionState` for server actions.

**Key Integrations**:

- **Auth**: Payload built-in (email/password), `getCurrentUser()` (server-side, `React.cache`), HTTP-only cookies. Roles: `admin`, `coach` (full access), `customer` (own data).
- **Payments**: Stripe singleton (`lib/stripe/client.ts`, pinned API v2026-07-29), Checkout + Webhook (`checkout.session.completed` → `Purchases`). Access granted via server-side verified records only.
- **Storage**: Not yet integrated — `media` collection currently uses Payload's default local-disk adapter (dev-only; will break on Vercel's ephemeral filesystem). Planned: `@payloadcms/storage-s3` plugin — a single S3-compatible adapter, since both Supabase Storage and Cloudflare R2 expose S3-compatible endpoints. Provider swap between environments is env-var only, no custom code layer. Two buckets planned: public (`media`) and private (`private-media`, purchase-gated video).
- **Email**: Resend (env vars set, not integrated).
- **Monitoring**: Sentry (env vars set, not integrated).
- **Analytics**: PostHog (planned).

**Environment**: `.env.example` defines all secrets (DB, Payload, Stripe, R2, Resend, Sentry, URLs). Never commit secrets.

- Storage configuration:
-
- - Both Supabase Storage and Cloudflare R2 are S3-compatible; both configured through the same `@payloadcms/storage-s3` plugin. Swapping providers between environments changes env vars only (`S3_*` / `PRIVATE_S3_*`), no per-provider code.
- - Public bucket (`media` collection): programme cover images, testimonial images, exercise images. Public read.
- - Private bucket (`private-media` collection, planned): exercise/workout videos. Payload-level read restricted; purchase-gated delivery to customers will go through a dedicated API route issuing signed URLs after verifying a `Purchases` record — deferred until video playback feature is built.
- - Supabase used for dev/demo; Cloudflare R2 reserved for client production delivery.

**Scripts**:

- `pnpm dev` (dev server), `pnpm build` (prod), `pnpm start` (prod), `pnpm lint`, `pnpm lint:fix`, `pnpm generate:types`, `pnpm prepare` (Husky).
- **Pre-commit**: Husky + lint-staged (ESLint + Prettier).

**Decisions**:

- Next.js + Payload for full-stack.
- PostgreSQL for data integrity.
- Tailwind + shadcn for UI consistency.
- Server-side auth & payments enforcement.
- Storage abstraction achieved via Payload's S3-compatible plugin (`@payloadcms/storage-s3`), not a custom-built provider-independent layer — both providers speak S3.
- Media split into public (`media`) and private (`private-media`, planned) collections to prevent unauthenticated access to purchase-gated video.
- Supabase Storage used for development/demo; Cloudflare R2 reserved for client production delivery.
- Resend/Sentry pending integration.
- Vercel recommended for deployment.

**Workflow**: Understand patterns → Implement → Validate locally → Lint/Build → Update docs → Update Memory Bank.
