# Active Context: Move Over

**Current Status**: Phase 4 (Infrastructure & Polish) **PAUSED at 3/8 items** (storage, CI/CD, testing done). **Phase 5 (Content Architecture & Site Management) IN PROGRESS — Item 1 (Site Globals) COMPLETE & VERIFIED (`193e15d`)**; Items 2–7 pending. Inserted after gap analysis found the app was infra-ready but not functionally complete against the original job spec: no page builder, no manageable navigation/footer, no booking/enquiry form, no nutrition guides section, and no demo content to show any of it.

**Phase 5: Content Architecture & Site Management** (planned — this is the core capability of the app; do not skip ahead to Phase 4B before this is done):

1. ✅ Globals: `SiteSettings` (identity/contact/social links), `Header` (primary nav), `Footer` (footer nav + copyright) — **DONE** (commit `193e15d`, migration `20260808_015949_add_site_globals` applied).
2. `Pages.layout` Blocks field, replacing fixed fields: Hero, RichText, ImageWithText, ProgrammeGrid, NutritionGuideGrid, TestimonialGrid, FaqAccordion, CTABanner, ContactForm.
3. `NutritionGuides` collection (public content, not purchase-gated — deliberate simplification).
4. `Enquiries` collection (public create, admin/coach read) + `ContactForm` block + server action — closes the missing booking/enquiry job-spec requirement.
5. Admin UX pass: branding (logo/favicon/panel title), fix dark-mode CSS bleed into admin panel (root layout separation — see Active Considerations), field descriptions/grouping for non-technical use, optional custom dashboard welcome view.
6. Seed data script (`scripts/seed.ts`, `pnpm seed`) — populates Globals, demo coach + demo customer, full programme hierarchies, nutrition guides, testimonials, FAQs, built pages, sample enquiries, one directly-inserted `Purchases` record (explicit seed-only exception to webhook-only invariant).
7. Validation: lint/typecheck/build pass, manual admin walkthrough proving a non-technical user could plausibly self-serve.

**Recent Work (Phase 4 — paused after these 3 items)**:

- **Media Storage**: `@payloadcms/storage-s3` added; two S3 plugin configs → public `media` (S3__) + `private-media` (PRIVATE_S3__). `Media` gained imageSizes (thumbnail/card/hero) + webp; `Exercises.video`/`Workouts.video` now upload to `private-media`. First migration baseline `20260807_104411`; `payload-types.ts` regenerated.
- **CI/CD**: GitHub Actions `ci.yml` — lint, type-check, and build jobs; build runs migrations + `pnpm build` on an ephemeral Postgres 16 service container. Migrations excluded from ESLint.
- **Testing**: Vitest 4 + 29 unit tests covering auth schema validation, Checkout session construction, webhook signature verification, purchase-gated access, and idempotent webhook recording; runs as its own CI job.

**Recent Work (Phase 3)**:

- **Stripe Integration**: `lib/stripe/client.ts` (singleton, pinned API v2026-07-29), Checkout flow, signed webhook (`checkout.session.completed` → `Purchases` record).
- **Access Control**: `features/billing/access.ts` (`hasProgrammeAccess`, `getPurchasedProgrammes`); server-side gating only.
- **Member UI**: Dashboard shows purchased programmes; workout viewer at `/dashboard/programmes/[slug]` (gated).
- **Validation**: `pnpm lint`, `tsc`, `build` pass.

**Recent Work (Phase 2)**:

- **Auth**: `lib/auth` (session, schemas, actions); React Hook Form + Zod v4; HTTP-only cookies; `getCurrentUser()` (server-side, `React.cache`).
- **Public Pages**: Programmes listing/detail, About (CMS-driven), Login/Signup.
- **Admin Hardening**: `isAdminOrCoachAdmin` access; customers blocked from `/admin`.

**Completed Phases**:

- **Phase 1**: Project setup (Next.js 16, Payload 3.86, shadcn, Tailwind v4, ESLint, Husky, `.env.example`).
- **Phase 2**: Auth + Public Content.
- **Phase 3**: Payments + Access Control.

**CMS Collections (12, current)**: Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, Media, PrivateMedia, Users. **Phase 5 adds**: NutritionGuides, Enquiries (collections) + SiteSettings, Header, Footer (Globals).

**Access Control**: Role-based (`admin`, `coach`, `customer`); public read for published content; purchases scoped to user; webhook creates records.

**Next Steps**: Phase 5 (above) first — this is the core capability the app exists to demonstrate. **Phase 4B (Infrastructure & Polish, resumes after Phase 5)**:

1. Sentry integration.
2. Resend email.
3. Loading/error/empty states.
4. Responsive polish.
5. Update README.md.

**Deferred**: `private-media` signed-URL delivery via dedicated API route (purchase-gated video playback — Payload read stays admin/coach-only placeholder until built).

**Active Considerations**:

- `payload-types.ts` regenerated with `private-media` + image sizes; will need another regeneration once Phase 5 collections/Globals land.
- Deployment platform flexible (Vercel recommended).
- Media storage integrated (`@payloadcms/storage-s3`): public `media` (S3__) + `private-media` (PRIVATE_S3__) buckets — same plugin, provider swap (Supabase dev/demo ↔ Cloudflare R2 client prod) is env-var only. No custom abstraction layer.
- `private-media` read is placeholder (`isAdminOrCoach`); purchase-gated signed-URL delivery via dedicated API route deferred to video-playback feature — tracked so it isn't silently dropped.
- Admin panel dark-mode display bug suspected: Tailwind `globals.css` (OKLCH/dark-mode variables) likely imported at a layout level that also wraps `app/(payload)/`, bleeding into Payload's own admin theme. Needs separate root layouts per route group — investigate `app/layout.tsx`, `app/(app)/layout.tsx`, `app/(payload)/layout.tsx` as part of Phase 5's admin UX pass.
- `progress.md` notes "do not modify `app/(payload)/`" — the Phase 5 dark-mode fix may require a scoped exception there; flag explicitly when it happens, don't edit silently.
- CI/CD: Vercel preview deployments and production currently share one Neon database (no branch-per-preview isolation yet). Known simplification for solo-dev demo phase — correct long-term fix is Neon's native Vercel-preview-branching integration. Revisit once real multi-environment risk exists.
- Sentry: env vars only, no code integration.
- `stripe-best-practices` agent skill active.
- Auth fully functional; dashboard shows purchased programmes.
- README still boilerplate.
- `app/my-route` commented out.
- Husky pre-commit hook verified.
- CI/CD: GitHub Actions live (`lint` / `type-check` / `build`). Migrations run on ephemeral Postgres 16 service container (never touches prod DB).
