# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish**

## Completed

- Project foundation, CI/CD, Husky/lint-staged, and Memory Bank established.
- Payload CMS and core CMS model implemented.
- Authentication, roles, dashboard protection, Stripe checkout/webhook, and purchase entitlements implemented.
- Frontend, responsive design, dark mode, SEO, and shadcn/ui implemented.
- Payload admin design system integrated.
- Page builder, Globals, Nutrition Guides, and Enquiries implemented.
- KORE branding implemented.
- Resend configured and admin password reset working.
- Mux video upload, webhook, signed playback, entitlement checks, admin preview, and replacement flow implemented.
- Canonical CMS routing implemented.
- Initial database migration committed.
- CI and environment configuration synchronized.
- Seed script updated to use the real gym/coaching images in `scripts/seed/assets/` (programme covers, nutrition guide covers, branding hero/about/exercise) instead of solid-colour placeholders.
- Seed programme data re-aligned with the current `programmes` collection: the legacy `videoUrl` field was removed (workouts now use the Mux `video` group) and each workout's `exercises` array now carries explicit `sets`/`reps`/`restTime` prescriptions matching the schema, instead of the old `exerciseKeys` list with hardcoded values.
- `features/video/lib/webhook.test.ts` re-aligned with the current webhook: mocks `@/lib/mux/asset` (`deleteAsset`), feeds the `withLock`/kv-lock mocks, adds the `attemptId` correlation-guard passthrough, and adds coverage for the `oldAssetId` superseded-asset cleanup (delete success, delete failure + retry on redelivery, attempt mismatch = stale event).
- Purchase/confirmation emails implemented with Resend: `features/billing/email.ts` (pure, escapable, unit-tested builder + `sendPurchaseConfirmationEmail` via the configured adapter) and `features/billing/webhook.ts` `recordCompletedPurchase` now resolves the customer email/name + programme title after creating a **verified** purchase, then sends the confirmation. Delivery is best-effort (swallowed + logged so a failure never breaks the webhook ack; Stripe redelivery never duplicates the email thanks to the existing idempotency guard). New tests in `features/billing/email.test.ts` and expanded `features/billing/webhook.test.ts`. Full suite: 64 tests pass.
- Mux playback live-verified end-to-end against real assets/entitlements: paying-member playback, public preview playback, and the Replace Video / Try Again flow all tested and working as expected.
- Development database separated from production (infra decision): preview/dev no longer share the same Neon database as production.
- Homepage hero enhanced with an animated `Stat` count-up component and a trust row (avatar group + star `Rating`).
- Homepage programme section implemented (marketing front-end, admin-managed content via CmsPage blocks): new `features/programmes/` feature area with `programme-presentation.ts` (enrichment + card data mapping), `ProgrammeCard`, and a client `ProgrammeGridClient` with category filter and empty state.
- Brand marks made theme-aware across site and admin: unified next-themes + Payload theme variables in `base.css`, adaptive mark tone via `--color-foreground`; site header/footer and Payload admin Logo/Icon components updated.
- Login/signup forms wired through React Hook Form's submit handler so Zod validation runs client-side before invoking the Server Action (server-side validation + form-level errors retained).
- Server Action origins (`localhost:3000`, `127.0.0.1:3000`) and body size limit (`2mb`) configured in `next.config.ts`.
- Workspace skills relocated from `.agents` to `.cline/skills`.
- `ctaBanner` block renderer refreshed to match the reference Kore CTA brand design (volt chip, decorative mark, eyebrow badge, Reveal animation, ink ArrowButtonLink) while staying admin-driven via the existing `CTABannerBlock` fields.
- Replaced the reusable `AccentHeading` word-split component with an admin-managed `accentWord` block field (type `text`) on the `hero`, `programmeGrid`, and `ctaBanner` blocks. Renderers highlight `block.accentWord` in `text-primary` within the heading; the old `headingWords`/`headingTail` split and `components/accent-heading.tsx` were removed.
- Migrated `faqAccordion` block to match the reference Kore FAQ design (single-open accordion with a rotating plus-icon badge). Splits the old flat stock-`Accordion` renderer into a server `faq-accordion.tsx` (fetches FAQs + resolves support link) and a `"use client"` `faq-accordion-client.tsx` (owns the single-open `openIndex` state, the `grid-rows` expand animation, and staggered `Reveal delay={i*60}`). Added `eyebrow`, `accentWord`, and a `link` (shared `fields/link`) to `FaqAccordion` block config so the heading and "Talk to a real human" support CTA are admin-driven; heading accent renders on its own line in italic `text-primary` (deliberate one-off divergence from the inline `accentWord()` helper to match the reference). New migration `20260909_015159` + regenerated types. Build + lint pass.
- Migrated `testimonialGrid` block to match the reference Kore testimonials design. Replaced the flat `Card`-based renderer with a server component that reproduces the distinctive layout: an eyebrow + two-line heading (accent word on its own line), a `lg:grid-cols-4` card grid where the first card spans two columns, each card wrapped in staggered `Reveal delay={i*90}` with a volt `QuotesIcon`, a 5-star row, a volt initials badge (initial derived from `name`), and a volt "outcome" result banner with an ink CTA pill. Added `eyebrow`, `accentWord`, `resultLabel`, `resultTitle`, and a `link` to the `TestimonialGrid` block config (all admin-driven). Extracted the shared break+italic accent renderer into `lib/accent-heading.tsx` (used by both FAQ + testimonials) and refactored `faq-accordion-client.tsx` to use it. New migration `20260909_021509` + regenerated types. Build + lint + 64 tests pass.
- Component composition pass: extracted the repeated section-header pattern into two reusable components. `components/ui/eyebrow.tsx` (`Eyebrow`) is the shared eyebrow primitive with `align` + a `compact` variant (the programme grid's denser label is now a named variant instead of ad-hoc className overrides); `features/pages/components/section-heading.tsx` (`SectionHeading`) composes `Reveal` + `Eyebrow` + the black uppercase display `h2` with a selectable accent mode (`break` = own-line italic accent via `accentHeading`, `inline` = inline `accentWord`). FAQ + Market testimonial grid + programme grid all now use these, removing the hand-duplicated `eyebrow`/`h2` markup. Hero + CTA pill badges left as-is (they are `inline-flex rounded-full` badges, a different visual than the `eyebrow` label).
- Migrated `nutrition` block to match the reference Kore Nutrition editorial section. New self-contained page block (`cms/blocks/Nutrition.ts` + `features/pages/components/blocks/nutrition.tsx`) with an image + floating "today's targets" stat card (volt progress bars), a heading + intro, a grid of 8 nutrition-topic icon tiles (volt on hover), and a "sample day" panel of 4 example meals. All content is admin-driven via the block fields (`eyebrow`, `heading`, `accentWord`, `intro`, `image`, `targets`, `topics` with a select-driven Phosphor icon map, `sampleMeals`). Registered in `cms/blocks/index.ts` + `render-blocks.tsx`. Wired into the homepage seed between testimonials and FAQ. New migration `20260909_031746` + regenerated types. Build + lint + 64 tests pass.

## Current Work

- Live-verify the purchase confirmation email end-to-end (real Resend key + Stripe webhook).

## Remaining — Phase 4B

- Add remaining loading, error, and empty states.
- Responsive and accessibility polish.
- Integrate Sentry.
- Update and verify README (still the default `create-next-app` template).

## Future

- Manual admin walkthrough verification.

## Known Issues

- Purchase confirmation email not yet live-verified end-to-end.
- Sentry is not integrated.
- No custom admin dashboard welcome view (intentional).

## Constraints

- Authentication must remain server-side; never trust client state.
- Signup must force `role: "customer"`.
- **All Mux assets are always created `signed`** — never create `public` playback policies; `isPreview` is a playback-time entitlement decision only.
- All email flows must use the configured Resend adapter.
- `Purchases` records are runtime-created **only** via the verified Stripe webhook (billing feature): the collection's `create` access is disabled and the handler uses `overrideAccess`.
- The seed script refuses to run under `NODE_ENV=production` (destructive demo reset).
- The seed script directly inserts one `Purchases` record as a **deliberately-flagged demo-only exception** to the "purchases only via webhook" invariant, so the demo customer's dashboard shows a purchased programme without a real checkout.
