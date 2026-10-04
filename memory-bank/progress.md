# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish**

## Completed

- Foundation: Next.js/Payload/Stripe/Mux architecture, Husky/lint-staged, Memory Bank, canonical CMS routing, dev/prod DB separation.
- CMS: Payload core model, page builder, Globals, nutrition guides, enquiries; shared `Eyebrow`/`SectionHeading` with `accentWord`.
- Marketing sections as admin-driven CMS blocks matching reference designs (hero, programme grid, CTA, FAQ, testimonials, nutrition, outcomes, marquee).
- Auth: roles, dashboard protection, login/signup forms with client-side Zod validation.
- Billing: Stripe checkout/webhook, minor-unit cents end-to-end via `lib/currency.ts`, entitlements + Resend confirmation email; live-verified.
- Programmes: price-0 accessible end to end via `hasProgrammeEntitlement`; member workout pages with per-programme progress through one entitlement re-verifying server action.
- Video: Mux upload, webhook, signed playback, entitlements, admin preview/replace; live-verified end to end.
- YouTube embeds: CMS collection plus homepage click-to-load facade block, seeded.
- Deploy: Vercel Git integration, `vercel-build` applies migrations on production builds only.
- Seed data: periodised programmes, exercise library, FAQs, purchases, mid-programme progress; media/videos attach by cached ids; testimonial images external.
- Polish: loading/error/empty states, responsive/a11y pass, gated Sentry, KORE branding, README front door.
- Demo mode: read-only revamp, four independent enforcement layers (systemPatterns).
- Live Preview: staff-gated Draft Preview for Pages; public stays published-only.
- Nutrition guides: public detail pages at `/nutrition/[slug]`.
- Nav links: header and footer resolve through one shared `resolveNavLinks` helper (systemPatterns).
- Interior page headers: shared `pageHeader` block + `PageIntro`/`PageAtmosphere`/`Breadcrumb` across CMS pages, `/nutrition/[slug]` and both `/programmes` routes — left-aligned, Hero display language (systemPatterns).
- Marketing copy is single-coach throughout, seeded for about/terms/privacy; legal content is ordinary admin-editable `richText`, not code (systemPatterns).
- Enquiries: the admin's `showProgrammeField` toggle now drives a real dropdown of published programmes, persisted to `Enquiries.interestedIn`.

## Backlog

Size tags: S = under an hour, M = half a day, L = multi-day.

### Tier 0 — before demo recording

- CTA banner badge advertises a "14-day free trial · No credit card" this product does not have, and it is not editable — `features/pages/components/blocks/cta-banner.tsx:44` (S)
- Seed comment claims the dashboard shows an order history; no customer-facing purchase history exists — `scripts/seed/data/purchases.ts:7` (S)
- Verify in `DEMO_MODE` that a customer opening a programme with no progress row does not error — `features/programmes/lib/progress.ts:253` (S)

### Tier 1 — product gaps

- Programme category/level/tags/tagline are hardcoded per slug and duration is regex-parsed from the title, so new programmes render with no category, tags or tagline — `features/programmes/lib/programme-presentation.ts:26` (L)
- Enquiries are stored but generate no notification email, so the coach must poll the admin list — `features/enquiries/actions.ts:44` (M)
- Refunded purchases keep their access; the webhook only handles `checkout.session.completed` — `features/billing/webhook.ts:16` (M)
- `siteName`, `tagline`, `logo`, `contactEmail` and `contactPhone` are editable but rendered nowhere; hide them or wire them up — `cms/globals/SiteSettings.ts:26` (S-M)
- `price` is entered in minor units (cents), so typing `149` bills $1.49 — `cms/collections/Programmes.ts:56` (S)

### Tier 2 — polish

- Hero stat figures and the trust-bar review claims are hardcoded in components, not admin-editable — `features/pages/components/hero/hero-stats.tsx:4`, `components/trust.tsx` (S-M)
- SEO is limited to the page `title`; no description, OG image, canonical or structured data — `features/pages/components/cms-page.tsx:76` (M)
- The block `link` field can only target CMS Pages, so no CTA can reach the code-driven `/programmes` route — `cms/blocks/fields/link.ts:29` (M)

### Tier 3 — low

- `/checkout/success` verifies nothing and renders identically for a logged-out visitor — `app/(app)/checkout/success/page.tsx:9` (S)
- `components/mode-toggle.tsx` is written but imported by nothing, so there is no visible light/dark switch — `components/mode-toggle.tsx:13` (S)
- Testimonial `imageUrl` is an unvalidated free-text URL — `cms/collections/Testimonials.ts:43` (S)
- "Kore" is hardcoded in the purchase email body, layout metadata, admin title suffix and footer copyright fallback — `features/billing/email.ts:7` (S-M)
- Purchase confirmation email still not live-verified end to end; needs a real Resend key and a live webhook invocation — `features/billing/email.ts:183` (S)
- Schema push is opt-in via `PAYLOAD_DB_PUSH` but not blocked when `DATABASE_URL` points at production — `payload.config.ts:38` (S)
