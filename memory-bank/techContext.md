# Tech Context: Move Over

**Stack**: Next.js 16.2.12, Payload CMS 3.86.0, React 19.2.4, TypeScript 5 (strict), pnpm, PostgreSQL, Tailwind CSS v4, shadcn/ui (base-lyra, taupe, hugeicons), Zod v4, React Hook Form, TanStack Query, Stripe ^22.4.0, `@payloadcms/storage-s3` 3.86.0, Vitest 4.1.10 (dev).

**Configuration**:

- **Next.js**: `withPayload` integration; route groups `app/(app)/` (public/auth), `app/(payload)/` (CMS admin).
- **TypeScript**: `strict: true`, `noEmit: true`, path aliases `@/*`, `@payload-config`.
- **Payload**: Lexical rich text, PostgreSQL adapter, Sharp image processing, 12 collections (incl. `private-media`), types regenerated to `payload-types.ts`. Phase 5 (planned) adds `NutritionGuides` + `Enquiries` collections and `SiteSettings`/`Header`/`Footer` Globals.
- **Styling**: Tailwind v4, OKLCH colors, dark mode, Geist/JetBrains fonts. Known issue: dark-mode variables likely bleeding into Payload admin panel CSS — suspected root-layout scoping problem, fix planned in Phase 5.
- **Forms**: RHF + Zod v4 (shared schemas), `useActionState` for server actions.
- **Testing**: Vitest (node env) — `vitest.config.ts` maps `@`/`@payload-config` aliases and no-ops `server-only` so server-bound modules are testable; tests co-locate as `*.test.ts`.

**Key Integrations**:

- **Auth**: Payload built-in (email/password), `getCurrentUser()` (server-side, `React.cache`), HTTP-only cookies. Roles: `admin`, `coach` (full access), `customer` (own data).
- **Payments**: Stripe singleton (`lib/stripe/client.ts`, pinned API v2026-07-29), Checkout + Webhook (`checkout.session.completed` → `Purchases`). Access granted via server-side verified records only.
- **Storage**: Implemented via `@payloadcms/storage-s3` plugin (single S3-compatible adapter) — two configs: public `media` bucket (S3__) and private `private-media` bucket (PRIVATE_S3__). Both Supabase Storage and Cloudflare R2 are S3-compatible, so provider swap between environments is env-var only, no code layer. `media` uses `imageSizes` (thumbnail/card/hero) + webp; `private-media` is purchase-gated video (Payload read admin/coach only).
- **Email**: Resend (env vars set, not integrated).
- **Monitoring**: Sentry (env vars set, not integrated).
- **Analytics**: PostHog (planned).

**Content Architecture (Phase 5 — planned, not yet implemented)**:

- **New collections**: `NutritionGuides` (title, slug, summary, richtext content, coverImage, featured) — public read; `Enquiries` (name, email, phone, message, optional programme relationship, status) — public create, admin/coach-only read/update.
- **New Globals**: `SiteSettings` (site name, tagline, logo, contact email/phone, social links array), `Header` (nav items — internal page ref or external URL), `Footer` (footer nav items + copyright).
- **`Pages` collection change**: fixed fields replaced with a `layout` Blocks field (Hero, RichText, ImageWithText, ProgrammeGrid, NutritionGuideGrid, TestimonialGrid, FaqAccordion, CTABanner, ContactForm).
- **Seed data**: `scripts/seed.ts`, run via `pnpm seed` (planned addition to `package.json`), uses Payload Local API to populate Globals, demo coach/customer users, full programme hierarchies, nutrition guides, testimonials, FAQs, built pages, sample enquiries, and one directly-inserted `Purchases` record (seed-only exception to the webhook-only invariant, guarded against production use).

**Environment**: `.env.example` defines all secrets (DB, Payload, Stripe, R2, Resend, Sentry, URLs). Never commit secrets.

- Storage configuration:
  - Both Supabase Storage and Cloudflare R2 are S3-compatible; both configured through the same `@payloadcms/storage-s3` plugin. Swapping providers between environments changes env vars only (`S3_*` / `PRIVATE_S3_*`), no per-provider code.
  - Public bucket (`media` collection): programme cover images, testimonial images, exercise images. Public read. Uses `imageSizes` (thumbnail/card/hero) + webp.
  - Private bucket (`private-media` collection): exercise/workout videos. Payload-level read restricted to admin/coach; purchase-gated delivery to customers deferred to a dedicated API route issuing signed URLs after verifying a `Purchases` record — pending until video playback feature is built.
  - Supabase used for dev/demo; Cloudflare R2 reserved for client production delivery.
  - First migration baseline `20260807_104411` (excluded from ESLint in `eslint.config.mjs`).

**Scripts**:

- `pnpm dev` (dev server), `pnpm build` (prod), `pnpm start` (prod), `pnpm lint`, `pnpm lint:fix`, `pnpm test` (`vitest run`), `pnpm test:watch` (`vitest`), `pnpm generate:types`, `pnpm prepare` (Husky).
- **Planned (Phase 5)**: `pnpm seed` (`tsx scripts/seed.ts`) — populates demo content via Payload Local API.
- **Pre-commit**: Husky + lint-staged (ESLint + Prettier).
- **CI**: GitHub Actions (`ci.yml`) — lint, type-check, unit tests, and build; build runs `pnpm payload migrate` + `pnpm build` against an ephemeral Postgres 16 service container.

**Decisions**:

- Next.js + Payload for full-stack.
- PostgreSQL for data integrity.
- Tailwind + shadcn for UI consistency.
- Server-side auth & payments enforcement.
- Storage abstraction achieved via Payload's S3-compatible plugin (`@payloadcms/storage-s3`), not a custom-built provider-independent layer — both providers speak S3.
- Media split into public (`media`) and private (`private-media`) collections to prevent unauthenticated access to purchase-gated video.
- Supabase Storage used for development/demo; Cloudflare R2 reserved for client production delivery.
- Resend/Sentry pending integration.
- Vercel recommended for deployment.
- CI/CD via GitHub Actions; migrations validated against an ephemeral Postgres service in CI (never runs against production DB).
- Unit testing via Vitest, focused on business-critical logic (auth validation, billing/access rules, payments); server-only modules mocked at the config level.
- Content management (Globals + Blocks) chosen over hardcoded nav/pages so the coach can add pages/navigation without a developer — this directly answers the job spec's core "manage without a developer" requirement, not just a technical convenience.
- Nutrition guides modeled as public content, not purchase-gated — avoids new access-control complexity for a job-spec item marked "if required."
- Seed data treated as part of the content-architecture phase, not deferred — undemonstrated blocks/globals prove nothing.

**Workflow**: Understand patterns → Implement → Validate locally → Lint/Build → Update docs → Update Memory Bank.
