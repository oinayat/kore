# Active Context

## Current Focus

**Phase 5 — Content Architecture & Site Management**

Phase 5 core work is substantially complete: Globals, Page Builder blocks, NutritionGuides, Enquiries/ContactForm, admin branding, theme isolation, coach-facing field descriptions, seed data, and Header/Footer wired into the frontend. Remaining Phase 5 work is validation and the manual walkthrough.

### Next

1. Validation

   - Run lint, type-check, tests, and build to re-validate the full Phase 5 surface.
   - Confirm `pnpm seed` runs against a clean DB (already exercised once — reset in `9a42fb2`).
   - Complete a manual admin walkthrough (Globals, Pages builder, collections, branding).

2. Optional custom admin dashboard welcome view

   - Declined for now: Payload's default admin list/actions are sufficient for a single coach, and a dashboard view adds surface area without clear value. Revisit only if coach onboarding/testing needs it.

3. Phase 4B (after Phase 5 closes)

   - Sentry, Resend, loading/error/empty states, responsive polish, README, private video signed-URL delivery.

## Important Decisions

- Rebranded the product to **Kore** across the working tree (visible branding + internal naming: package name, example DB name, seed emails/social URLs, admin logo). The prior working title is no longer referenced anywhere in the codebase; Git history is intentionally preserved and left untouched — all changes apply only from this commit forward.
- Phase 5 must be completed before returning to Phase 4B infrastructure work.
- `NutritionGuides` is public content and is not purchase-gated.
- `Enquiries` supports public submission; admin/coach users manage enquiries.
- `Pages` uses a block-based layout for flexible CMS-managed pages.
- Public `media` and private `private-media` remain separate collections.
- Authentication and programme access remain server-side only.
- Runtime `Purchases` are created by the Stripe webhook. Direct creation is a seed-only exception.
- Admin branding uses a custom `Logo` component (headless + wordmark) and `— Kore Admin` title suffix; favicon is the app favicon.
- Deliberately **not** building a custom admin dashboard welcome view (see Next above).
- `Faqs.answer` is required (NOT NULL) so RichText renderers can assume a non-null value.

## Active Issues

### Private Video Delivery

`private-media` uploads exist, but customer delivery is not implemented. Purchase-gated signed-URL delivery remains deferred until the video playback feature. No client-facing video playback route exists yet.

### Validation Not Yet Re-Run

Lint/type-check/tests/build have not been re-run across the entire Phase 5 surface since the Header/Footer wiring and FAQ type fix. Run before declaring Phase 5 complete.

### Environment

Preview and production currently share the same Neon database. This is acceptable for the current solo-development/demo stage but should be revisited before real multi-environment usage.

## Constraints

- Do not modify `app/(payload)/` except for the completed dark-mode/theme isolation fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Never trust client-side authentication state.
- Signup must force the `customer` role.
- Keep direct Purchase creation restricted to the guarded seed script.
