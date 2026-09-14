# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish**

## Completed

- Project foundation: CI/CD, Husky/lint-staged, Memory Bank established.
- CMS: Payload core model, Page builder, Globals, Nutrition Guides, Enquiries.
- Auth: roles, dashboard protection, login/signup forms with client-side Zod validation.
- Billing: Stripe checkout/webhook, purchase entitlements, purchase confirmation email via Resend.
- Frontend base: responsive design, dark mode, SEO, shadcn/ui, Payload admin design system.
- KORE branding: theme-aware brand marks across site and admin.
- Video: Mux upload, webhook, signed playback, entitlements, admin preview, and replace flow — live-verified end-to-end against real assets. (Purchase-gated hosted video only — see Backlog for the coach's own public YouTube video.)
- Infra: canonical CMS routing, dev/prod database separation, CI and env config synchronized.
- Seed data: realistic periodised programmes (2-3 phases each, day-level coaching notes), 28-movement exercise library, 10 FAQs, multi-customer purchases (incl. one refunded), programme-progress states from real day IDs; seed uploads two MP4s to Mux and attaches them ready to every workout day.
- Server Actions configured with allowed origins and body size limit.
- Homepage marketing sections built as CMS blocks, admin-driven, matching reference Kore designs: hero (animated stat + trust row), programme grid (category filter), CTA banner, FAQ accordion, testimonial grid, nutrition editorial.
- Shared `Eyebrow`/`SectionHeading` components extracted from repeated block patterns; `accentWord` block field replaces the old `AccentHeading` component across all section headings.
- Workspace skills relocated to `.cline/skills`.
- Loading/error/empty state audit: route-level `loading.tsx` skeletons, a shared `(app)/error.tsx` boundary, and a global branded `not-found.tsx`.
- Sentry integrated (client/server/edge, `instrumentation.ts`, error boundaries), gated on `SENTRY_ENABLED`/DSN so local dev and CI send nothing.
- README replaced with a concise project front door linking to `memory-bank/` for detail.
- Progress tracking: new `programme-progress` collection (isSelf access, one record per customer + programme, derived current state) with a single server-action write path re-verifying entitlement; types + migration generated (CI applies).
- Member program experience: Udemy-style overview + workout learning pages (Mux video, exercises with sets/reps/rest, mark complete, prev/next nav), desktop curriculum sidebar, mobile contents drawer, resume/continue CTA, per-programme progress on dashboard My Programmes cards.

## In Progress

- Outcomes and Marquee CMS blocks being migrated from the reference app.

## Remaining — Phase 4B

- Responsive and accessibility polish.

## Backlog (beyond Phase 4B)

- YouTube video embed for the coach's own channel content — Mux purchase-gated video is done; embedding the coach's own public YouTube videos is not yet built.

## Future

- Manual admin walkthrough verification.

## Known Issues

- Purchase confirmation email not yet live-verified end-to-end — requires a real Resend key and a live Stripe webhook invocation to confirm; not blocked on further code changes.
- No custom admin dashboard welcome view (intentional).
