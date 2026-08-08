# Active Context

## Current Focus

**Phase 5 — Content Architecture & Site Management**

Phase 5 items 1–4 are complete. The immediate focus is the remaining admin UX, seed data, and validation work.

### Next

1. Admin UX

   - Add Payload admin branding.
   - Fix application dark-mode CSS bleeding into the Payload admin.
   - Improve field descriptions/grouping for non-technical coaches.
   - Optionally add a custom dashboard welcome view.

2. Seed data

   - Add `scripts/seed.ts` and `pnpm seed`.
   - Populate representative Globals, users, programme content, nutrition guides, testimonials, FAQs, pages, and enquiries.
   - Allow one direct `Purchases` record only inside the guarded seed script.

3. Validation

   - Regenerate Payload types.
   - Run lint, type-check, tests, and build.
   - Complete a manual admin walkthrough.

## Important Decisions

- Phase 5 must be completed before returning to Phase 4B infrastructure work.
- `NutritionGuides` is public content and is not purchase-gated.
- `Enquiries` supports public submission; admin/coach users manage enquiries.
- `Pages` uses a block-based layout for flexible CMS-managed pages.
- Public `media` and private `private-media` remain separate collections.
- Authentication and programme access remain server-side only.
- Runtime `Purchases` are created by the Stripe webhook. Direct creation is a seed-only exception.

## Active Issues

### Payload Admin Dark Mode

Application Tailwind/dark-mode styles are bleeding into the Payload admin UI.

Investigate the root/layout structure and isolate application styles from `app/(payload)/`. A scoped change to the Payload root layout is allowed for this specific fix.

### Private Video Delivery

`private-media` uploads exist, but customer delivery is not implemented. Purchase-gated signed-URL delivery remains deferred until the video playback feature.

### Environment

Preview and production currently share the same Neon database. This is acceptable for the current solo-development/demo stage but should be revisited before real multi-environment usage.

## Constraints

- Do not modify `app/(payload)/` except when implementing the explicitly planned dark-mode fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Never trust client-side authentication state.
- Signup must force the `customer` role.
- Keep direct Purchase creation restricted to the guarded seed script.
