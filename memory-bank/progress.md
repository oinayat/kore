# Progress

## Current Status

**Phase 5 — Content Architecture & Site Management:** In progress (items 1–4 + 5/6/7 substantially complete)
**Phase 4 — Infrastructure & Polish:** Paused

Phases 1–3 are complete.

### Completed

- Project foundation, `.clinerules`, Memory Bank, AGENTS.md, pnpm workspace, Husky/lint-staged.
- Payload CMS with core content collections, role-based access, drafts, and Lexical.
- Server-side authentication and protected dashboard.
- Public programme pages, SEO, Tailwind v4, dark mode, and shadcn/ui.
- Stripe checkout, webhook handling, purchases, and programme access control.
- S3-compatible public/private media storage.
- GitHub Actions CI with lint, type-check, tests, and build.
- Vitest unit tests for authentication and billing.
- SiteSettings, Header, and Footer Globals.
- Pages page-builder with reusable content blocks.
- NutritionGuides collection and page-builder block.
- Enquiries collection and ContactForm block/server action.
- Admin branding: custom Logo component, favicon, "— Kore Admin" panel title suffix.
- Field descriptions/grouping across content collections for coach usability.
- Isolated application theme so app Tailwind/dark-mode CSS no longer bleeds into Payload admin.
- Guarded `scripts/seed.ts` + `pnpm seed` (blocked in production; populates Globals, users, programme hierarchy, nutrition guides, testimonials, FAQs, built Pages, enquiries, one direct Purchases record).
- Header/Footer Globals wired into the frontend layout via `SiteHeader`/`SiteFooter` Server Components + `features/pages/lib/globals.ts`.
- Made `Faqs.answer` required + NOT NULL migration (fixed build-time RichText type error).

## Phase 5 — Remaining

- [ ] Optional custom admin dashboard welcome view (chosen not to implement — see Active Context).
- [ ] Run lint/type-check/tests/build to re-validate the full Phase 5 surface.
- [ ] Complete manual admin walkthrough.

## Phase 4B — After Phase 5

- [ ] Sentry integration.
- [ ] Resend email integration.
- [ ] Loading, error, and empty states.
- [ ] Responsive polish.
- [ ] Update README.md.
- [ ] Implement signed-URL delivery for private videos.

## Known Issues

- README is still boilerplate.
- `app/my-route` is unused/commented and should be removed or implemented.
- Private video delivery (purchase-gated signed URLs for `private-media`) is not yet implemented.
- Validation (lint/type-check/tests/build) for the full Phase 5 surface has not yet been re-run end-to-end.
- No custom admin dashboard welcome view (deliberate decision — see Active Context).

## Important Constraints

- Do not modify `app/(payload)/` except for the explicitly planned root-layout fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Authentication must remain server-side; never trust client auth state.
- Signup must force `role: "customer"`.
- Runtime Purchases are created through the Stripe webhook. Direct Purchase insertion is permitted only in the guarded demo seed script.
- Public `media` and purchase-gated `private-media` remain separate collections.
