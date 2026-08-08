# Active Context

## Current Focus

**Phase 5 — Content Architecture & Site Management:** COMPLETE

Phase 5 core work and the CMS routing consolidation are done, and the full validation pass (lint, type-check, tests, build) is green. Focus moves to the newly queued admin/seed tasks first, then Phase 4B.

### Next — Queued Admin, Seed & Branding Tasks (before Phase 4B)

1. Enable Payload CMS **Preview** in the admin dashboard.
2. Unsplash/Pexels images for seed data — decide how remote image URLs are stored (prefer remote URLs instead of local file uploads; exact approach settled when the task is picked up).
3. Minimalistic admin dashboard branding — add a proper logo and other branding while keeping Payload CMS changes minimal.

### After — Phase 4B (Infrastructure & Polish)

1. Signed-URL delivery for private videos (the recurring Active Issue) — purchase-gated streaming for `private-media`.
2. Sentry integration.
3. Resend email integration.
4. Loading, error, and empty states.
5. Responsive polish.
6. Update README.md (remove boilerplate).

Optional Phase 5 follow-up: a manual admin walkthrough to eyeball Globals, Pages builder, collections, and branding.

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
- **CMS routing is single-canonical**: the site root `/` renders the CMS "home" page (slug `home`) through one shared `CmsPage` component; the `[slug]` catch-all serves every other published `Pages` doc and redirects `/home` → `/`; all internal page links resolve via `pageHref` (maps `home` → `/`). The redundant `about/page.tsx` static wrapper was removed.

## Active Issues

### Private Video Delivery

`private-media` uploads exist, but customer delivery is not implemented. Purchase-gated signed-URL delivery remains deferred until the video playback feature. No client-facing video playback route exists yet.

### Environment

Preview and production currently share the same Neon database. This is acceptable for the current solo-development/demo stage but should be revisited before real multi-environment usage.

## Constraints

- Do not modify `app/(payload)/` except for the completed dark-mode/theme isolation fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Never trust client-side authentication state.
- Signup must force the `customer` role.
- Keep direct Purchase creation restricted to the guarded seed script.
