# Progress: Move Over

**Status**: **Phase 4 (Infrastructure & Polish) PAUSED at 3/8 items** (storage, CI/CD, testing done). **Phase 5 (Content Architecture & Site Management) IN PROGRESS — Item 1 (Site Globals) COMPLETE; Item 2 (Page Builder) COMPLETE.** Phases 1–3 complete.

**Working Tree**: Clean.

**Completed**:

- **Foundation**: `.clinerules` (00-09), Memory Bank, AGENTS.md, Husky + lint-staged (verified), pnpm workspace, `.env.example`.
- **CMS**: 12 collections (Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, Users, Media, PrivateMedia) with Lexical, drafts, and role-based access (`admin`, `coach`, `customer`).
- **Auth**: Server-side sessions (`getCurrentUser`, HTTP-only cookies), Zod v4 schemas, RHF + server actions, protected dashboard, role enforcement (`access.admin`).
- **Public UI**: Homepage, Programmes listing/detail (depth 3), About (CMS), SEO, Tailwind v4, OKLCH, dark mode, shadcn/ui.
- **Billing**: Stripe singleton (`lib/stripe/client.ts`, API v2026-07-29), Checkout, signed webhook (`Purchases` record), server-side access gating, purchased programmes list, workout viewer.
- **Storage**: `@payloadcms/storage-s3` for public `media` (S3__) + new `private-media` (PRIVATE_S3__); `media` imageSizes (thumbnail/card/hero) + webp; `Exercises.video`/`Workouts.video` now gated via `private-media`. First migration baseline `20260807_104411`; ESLint excludes `migrations/**`.
- **CI/CD**: GitHub Actions `ci.yml` — lint, type-check, and build; build runs migrations against ephemeral Postgres 16 service container (never touches prod DB).
- **Testing**: Vitest 4 (node env) + 29 unit tests — auth validation (`lib/auth/schemas`), billing (`client`, `access`, `webhook`); wired into CI as its own job.
- **Types**: `payload-types.ts` regenerated (incl. `private-media` + image sizes).
- **Docs**: All Memory Bank files updated with Phase 5 plan.
- **Phase 5 Item 1 — Site Globals (COMPLETE)**: `cms/globals/SiteSettings.ts`, `cms/globals/Header.ts`, `cms/globals/Footer.ts` created; registered in `payload.config.ts` `globals` array. Access: `read` public, `update` `isAdminOrCoach` (Payload Globals support only `read`/`update`, not `create`/`delete` — singletons). Nav items support internal `pages` relation or external `url` (conditional via `type` select + `admin.condition`/`validate`; `validate` params explicitly typed because Payload's field validate gives no contextual typing under noImplicitAny). Migrations generated & applied; `payload-types.ts` regenerated with the three globals; lint/build pass.
- **Phase 5 Item 2 — Page Builder (COMPLETE)**: Blocks field for Pages collection with Hero, RichText, ImageWithText, ProgrammeGrid, TestimonialGrid, FaqAccordion, CTABanner, and reusable Link field; migration applied; renderers created; pages updated to use layout blocks; lint/build pass.

**Next — Phase 5: Content Architecture & Site Management (core capability — Item 1 done, rest pending)**:

- [x] `SiteSettings` Global (identity, contact, social links).
- [x] `Header` Global (nav items: internal page ref or external URL).
- [x] `Footer` Global (footer nav items + copyright).
- [x] `Pages.layout` Blocks field: Hero, RichText, ImageWithText, ProgrammeGrid, TestimonialGrid, FaqAccordion, CTABanner (with reusable Link field inside blocks).
- [ ] `NutritionGuides` collection (public content).
- [ ] `Enquiries` collection + `ContactForm` block + server action (booking/enquiry — job-spec requirement, currently missing).
- [ ] Admin branding (logo, favicon, panel title).
- [ ] Fix dark-mode CSS bleed into Payload admin (root layout separation).
- [ ] Field descriptions/grouping pass for non-technical coach use.
- [ ] Optional custom dashboard welcome view.
- [ ] `scripts/seed.ts` + `pnpm seed` — demo content across all collections/Globals, including one directly-inserted `Purchases` record (seed-only, guarded).
- [ ] Regenerate `payload-types.ts`; lint/typecheck/build pass; manual admin walkthrough.

**Then — Phase 4B: Infrastructure & Polish (resumes after Phase 5)**:

- [ ] Sentry integration.
- [ ] Resend email.
- [ ] Loading/Error/Empty states.
- [ ] Responsive polish.
- [ ] Update README.md.
- [ ] `private-media` signed-URL delivery (video playback feature).

**Storage Plan** (unchanged, already implemented):

- Implemented via `@payloadcms/storage-s3` (single S3-compatible adapter).
- Dev/Demo: Supabase Storage; Client Production: Cloudflare R2 — provider swap is env-var only, no custom abstraction.
- Two collections: `media` (public, images) + `private-media` (purchase-gated videos).

**Known Issues**:

- README is default boilerplate.
- `app/my-route` commented out (remove or use).
- Sentry, Resend: not yet integrated.
- `private-media` customer delivery not built — Payload read is admin/coach only (placeholder); signed-URL API route deferred to video-playback feature.
- Payload admin panel dark-mode display broken on some pages (Tailwind theme bleeding into admin CSS, suspected root layout issue) — fix planned in Phase 5.
- App is infra-ready but not yet functionally complete against original job spec: no live page builder, no booking form, no nutrition section, no demo content. Phase 5 closes these gaps before Phase 4B polish resumes. Nav/footer Globals are now defined in the CMS (Item 1) but frontend rendering of them is not yet wired.
- `server-only` works via Next.js (no install needed).

**Notes**:

- Do not modify `app/(payload)/` — except the scoped, explicitly-flagged root-layout exception planned in Phase 5 for the dark-mode fix.
- Regenerate types via `pnpm generate:types`.
- Signup forces `role: "customer"` server-side.
- Purchases created only via webhook — **except** the Phase 5 seed script, which inserts one `Purchases` record directly for demo purposes; guarded against production use, never a pattern for app runtime code.
- Auth state server-side only; client never trusted for auth.
- Use `pnpm` exclusively.
