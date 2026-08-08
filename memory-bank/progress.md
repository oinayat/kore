# Progress

## Current Status

**Phase 5 — Content Architecture & Site Management:** In progress
**Phase 4 — Infrastructure & Polish:** Paused

Phases 1–3 are complete. Phase 5 items 1–4 are complete.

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

## Phase 5 — Remaining

- [ ] Admin branding: logo, favicon, panel title.
- [ ] Fix dark-mode CSS bleeding into Payload admin.
- [ ] Improve field descriptions/grouping for coach usability.
- [ ] Optional custom admin dashboard welcome view.
- [ ] Add guarded `scripts/seed.ts` and `pnpm seed`.
- [ ] Regenerate types and run lint/type-check/tests/build.
- [ ] Complete manual admin walkthrough.
- [ ] Wire Header/Footer Globals into the frontend.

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
- Payload admin dark-mode styling needs isolation from the application root theme.
- Private video delivery is not yet implemented.
- Header/Footer CMS data is not yet rendered by the frontend.

## Important Constraints

- Do not modify `app/(payload)/` except for the explicitly planned root-layout fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Authentication must remain server-side; never trust client auth state.
- Signup must force `role: "customer"`.
- Runtime Purchases are created through the Stripe webhook. Direct Purchase insertion is permitted only in the guarded demo seed script.
- Public `media` and purchase-gated `private-media` remain separate collections.
