# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish**

## Completed

- Foundation: Next.js/Payload/Stripe/Mux architecture, CI/CD with Husky/lint-staged, Memory Bank, canonical CMS routing, dev/prod DB separation.
- CMS: Payload core model, page builder, Globals, nutrition guides, enquiries; shared `Eyebrow`/`SectionHeading` components with `accentWord` field.
- Homepage marketing sections built as admin-driven CMS blocks matching reference designs (hero, programme grid, CTA, FAQ, testimonials, nutrition, outcomes, marquee with reduced-motion fallback).
- Auth: roles, dashboard protection, login/signup forms with client-side Zod validation.
- Billing: Stripe checkout/webhook with minor-unit cents end-to-end via `lib/currency.ts`; live-verified via test purchase; entitlements + Resend confirmation email.
- Free programmes: price-0 programmes member-accessible end to end via `hasProgrammeEntitlement`.
- Video: Mux upload, webhook, signed playback, entitlements, admin preview/replace — live-verified end to end (purchase-gated hosted video).
- YouTube embeds: CMS-managed collection plus homepage click-to-load facade block, seeded.
- Member experience: overview + workout learning pages (mark complete, prev/next, curriculum sidebar/drawer, resume CTA) with per-programme progress on dashboard.
- Progress tracking: `programme-progress` collection with a single server-action write path re-verifying entitlement.
- Production deploy pipeline live: migrate prod DB, then prebuilt Vercel deploy; `deploy.yml` sources pnpm/Node versions from `package.json`.
- Seed data: periodised programmes, exercise library, FAQs, purchases, mid-programme progress; media/videos attach by cached ids; testimonial images external.
- Polish: loading/error/empty states, responsive/a11y pass, Sentry (gated), KORE branding, README front door.
- Demo mode: complete read-only revamp (enforcement layers in systemPatterns).
- Mux client is lazily constructed via `getMux()` (`lib/mux/client.ts`); importing it no longer throws when env vars are absent.
- Live Preview: staff-gated Draft Preview / Live Preview for Pages via Next draft mode (`app/api/preview` + `RefreshRouteOnSave`); public reads stay published-only.

## Remaining — Phase 4B

- None. Phase 4B complete.

## Backlog (beyond Phase 4B)

- None.

## Future

- Manual admin walkthrough verification.

## Known Issues

- Purchase confirmation email not yet live-verified end-to-end — requires a real Resend key and a live Stripe webhook invocation to confirm; not blocked on further code changes.
- No custom admin dashboard welcome view (intentional).
