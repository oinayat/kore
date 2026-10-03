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

## Future

- Manual admin walkthrough verification.
- Consider blocking schema push when `DATABASE_URL` points at production, so a misconfigured local env cannot push.

## Known Issues

- Purchase confirmation email not yet live-verified end-to-end — requires a real Resend key and a live Stripe webhook invocation to confirm; not blocked on further code changes.
- `Hero` block: the stat figures and the "Built for better results" pill copy are hardcoded in the renderer, not editable in the admin.
- No custom admin dashboard welcome view (intentional).
