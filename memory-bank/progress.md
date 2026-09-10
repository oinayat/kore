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
- Loading/error/empty state audit: added route-level `loading.tsx` skeletons (site, programmes, programme detail, dashboard), a shared `(app)/error.tsx` boundary, and a global branded `not-found.tsx`; existing empty/error states in forms, programme content, and the marketing blocks were confirmed/kept.
- AGENTS.md extended with a Sentry agent-rules block following the existing block pattern.
- Sentry integrated: `@sentry/nextjs` via wizard; client/server/edge init files, `instrumentation.ts` (`onRequestError`), `global-error.tsx`, and `(app)/error.tsx` capture; all gated on `SENTRY_ENABLED`/DSN so local dev & CI send nothing.

## Current Work

- Live-verify the purchase confirmation email end-to-end (real Resend key + Stripe webhook).
- Outcomes + Marquee CMS blocks migrated from reference app.

## Remaining — Phase 4B

- Responsive and accessibility polish.
- Update and verify README (still the default `create-next-app` template).

## Future

- Manual admin walkthrough verification.

## Known Issues

- No custom admin dashboard welcome view (intentional).
