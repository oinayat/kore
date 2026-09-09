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
- Video: Mux upload, webhook, signed playback, entitlements, admin preview, and replace flow — live-verified end-to-end against real assets.
- Infra: canonical CMS routing, dev/prod database separation, CI and env config synchronized.
- Seed data: uses real gym/coaching images; programme data aligned to current schema (Mux video group, explicit exercise prescriptions).
- Server Actions configured with allowed origins and body size limit.
- Homepage marketing sections built as CMS blocks, admin-driven, matching reference Kore designs: hero (animated stat + trust row), programme grid (category filter), CTA banner, FAQ accordion, testimonial grid, nutrition editorial.
- Shared `Eyebrow`/`SectionHeading` components extracted from repeated block patterns; `accentWord` block field replaces the old `AccentHeading` component across all section headings.
- Workspace skills relocated to `.cline/skills`.

## Current Work

- Live-verify the purchase confirmation email end-to-end (real Resend key + Stripe webhook).
- Outcomes CMS block migrated from reference app (sticky intro + staggered outcome tiles + movement library strip).

## Remaining — Phase 4B

- Add remaining loading, error, and empty states.
- Responsive and accessibility polish.
- Integrate Sentry.
- Update and verify README (still the default `create-next-app` template).

## Future

- Manual admin walkthrough verification.

## Known Issues

- Sentry is not integrated.
- No custom admin dashboard welcome view (intentional).
