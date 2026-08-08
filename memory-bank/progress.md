# Progress

## Current Status

**Phase 5 — Content Architecture & Site Management:** Complete
**Admin, Seed & Branding queue:** Next (before Phase 4B)
**Phase 4 — Infrastructure & Polish (Phase 4B):** After admin/seed queue

Phases 1–3 are complete. Phase 5 is complete, including the CMS routing consolidation and full validation (lint, type-check, tests, build all passing). Three user-requested tasks were queued ahead of Phase 4B.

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
- Consolidated CMS page routing: single shared `CmsPage` component (`features/pages/components/cms-page.tsx`); root `/` renders the CMS "home" page; `/home` redirects to `/`; deleted redundant `about/page.tsx`; `pageHref` maps the "home" slug to `/`.

## Queued — Admin, Seed & Branding Tasks (before Phase 4B)

- [ ] Enable Payload CMS Preview in the admin dashboard.
- [ ] Unsplash/Pexels images for seed data — remote URL strategy (no local uploads; exact approach TBD when picked up).
- [ ] Minimalistic admin dashboard branding — proper logo + branding, keep Payload CMS changes minimal.

## Phase 4B — Next (after admin/seed queue)

- [ ] Sentry integration.
- [ ] Resend email integration.
- [ ] Loading, error, and empty states.
- [ ] Responsive polish.
- [ ] Update README.md.
- [ ] Implement signed-URL delivery for private videos.
- [ ] Optional: manual admin walkthrough verification of Phase 5 features (Globals, Pages builder, collections, branding).

## Known Issues

- README is still boilerplate.
- `app/my-route` is unused/commented and should be removed or implemented.
- Private video delivery (purchase-gated signed URLs for `private-media`) is not yet implemented.
- No custom admin dashboard welcome view (deliberate decision — see Active Context).

## Important Constraints

- Do not modify `app/(payload)/` except for the explicitly planned root-layout fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Authentication must remain server-side; never trust client auth state.
- Signup must force `role: "customer"`.
- Runtime Purchases are created through the Stripe webhook. Direct Purchase insertion is permitted only in the guarded demo seed script.
- Public `media` and purchase-gated `private-media` remain separate collections.
