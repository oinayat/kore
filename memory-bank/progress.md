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
- Member experience: workout learning pages (mark complete, prev/next, curriculum) with per-programme progress; `programme-progress` writes go through one server action re-verifying entitlement.
- Production deploy pipeline live: migrate prod DB, then prebuilt Vercel deploy; `deploy.yml` sources pnpm/Node versions from `package.json`.
- Seed data: periodised programmes, exercise library, FAQs, purchases, mid-programme progress; media/videos attach by cached ids; testimonial images external.
- Polish: loading/error/empty states, responsive/a11y pass, Sentry (gated), KORE branding, README front door.
- Demo mode: complete read-only revamp (enforcement layers in systemPatterns).
- Live Preview: staff-gated Draft Preview for Pages — drafts render only for staff in preview; public stays published-only.
- Nutrition guides: public detail pages at `/nutrition/[slug]`. The grid block linked to a route that never existed, so all guide cards 404'd.
- Drafts-enabled collections (`nutrition-guides`, `programmes`) use `publicRead`; public reads merge filters into one `where`.

## Remaining — Phase 4B

- None. Phase 4B complete.

## Backlog (beyond Phase 4B)

- None.

## Future

- Manual admin walkthrough verification.
- Optional hardening: `pnpm seed` loads `.env.local` (which sets `PAYLOAD_DB_PUSH=true`) and never checks that `DATABASE_URL` is non-production, so pointing it at prod would push schema and re-create the `dev`/`-1` marker. Consider a host assertion in `payload.config.ts`.

## Known Issues

- Footer Explore links fall back to `"#"` for unexpanded page relations (`site-footer.tsx`), where the header already resolves via `resolvePageSlug`.
- Purchase confirmation email not yet live-verified end-to-end — requires a real Resend key and a live Stripe webhook invocation to confirm; not blocked on further code changes.
- No custom admin dashboard welcome view (intentional).
