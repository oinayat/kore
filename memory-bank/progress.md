# Progress

## Current Status

**Phase 5 — Content Architecture & Site Management:** Complete
**Admin, Seed & Branding queue:** 3/4 done (Preview ✅, branding ✅, Email/Resend ✅ — DNS verified, real delivery confirmed) — Unsplash/Pexels seed images remaining
**Phase 4 — Infrastructure & Polish (Phase 4B):** After seed-image task

Phases 1–3 and Phase 5 are complete with validation green (lint, type-check, tests, build). All queued admin/seed/branding tasks are done except Unsplash/Pexels seed images; the Email/Resend item is complete (DNS verified, real delivery confirmed) with application email flows still to implement.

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
- KORE brand system: centralized marks in `components/brand/marks.tsx` (tokens, shared glyph geometry, symbol, wordmark, lockup, app icon, favicon) + `components/brand/icon-svg.ts`; Next.js `app/icon.tsx` + `app/apple-icon.tsx`; `SiteHeader` wordmark; minimal Payload admin branding — custom `Logo`/`Icon` components (`cms/admin/components/`), "— Kore Admin" title suffix, admin favicon via `/icon`.
- Email/Resend verified & working: `@payloadcms/email-resend` installed; `resendAdapter` wired into `payload.config.ts` (from name "Kore", env-driven from address/API key); `RESEND_API_KEY` + `EMAIL_FROM_ADDRESS` documented in `.env.example` and working. DNS/domain verification for `kore.work.gd` is complete and real delivery was confirmed via the Payload admin password-reset flow (Payload → Resend → real inbox). **Application email flows are NOT implemented yet** — no `sendEmail` calls; purchases send no custom purchase/confirmation emails.
- Payload Live Preview: `livePreview` config (pages), `RefreshRouteOnSave` in app layout, `CmsPage` draft-aware reads.
- Field descriptions/grouping across content collections for coach usability.
- Isolated application theme so app Tailwind/dark-mode CSS no longer bleeds into Payload admin.
- Guarded `scripts/seed.ts` + `pnpm seed` (blocked in production; populates Globals, users, programme hierarchy, nutrition guides, testimonials, FAQs, built Pages, enquiries, one direct Purchases record).
- Header/Footer Globals wired into the frontend layout via `SiteHeader`/`SiteFooter` Server Components + `features/pages/lib/globals.ts`.
- Made `Faqs.answer` required + NOT NULL migration (fixed build-time RichText type error).
- Consolidated CMS page routing: single shared `CmsPage` component (`features/pages/components/cms-page.tsx`); root `/` renders the CMS "home" page; `/home` redirects to `/`; deleted redundant `about/page.tsx`; `pageHref` maps the "home" slug to `/`.

## Remaining — Unsplash/Pexels Seed Images (before Phase 4B)

- [ ] Unsplash/Pexels images for seed data — remote URL strategy (no local uploads; currently in-memory solid-colour PNGs via sharp in `scripts/seed/lib/media.ts`).

## Remaining — Email / Resend (adapter verified; application flows to implement)

- [x] DNS verification for `kore.work.gd` (Resend) — complete.
- [x] Real email delivery test — done (verified via the Payload admin password-reset flow; Payload → Resend → real inbox).
- [ ] Implement application email flows — purchases currently send no custom purchase/confirmation emails; there are zero `sendEmail` calls in app code. (Do not consider purchase emails implemented.)

## Phase 4B — Next (after seed-image task)

- [ ] Sentry integration.
- [ ] Implement application email flows via Resend (e.g., custom purchase/confirmation emails) — DNS verification and real delivery are done; app flows are not implemented yet.
- [ ] Loading, error, and empty states.
- [ ] Responsive polish.
- [ ] Update README.md.
- [ ] Implement signed-URL delivery for private videos.
- [ ] Optional: manual admin walkthrough verification of Phase 5 features (Globals, Pages builder, collections, branding).

## Known Issues

- README is still boilerplate.
- Resend is verified & working (DNS verified for `kore.work.gd`, real delivery confirmed via Payload admin password-reset flow). Custom application email flows are not implemented: purchases send no custom purchase/confirmation emails (Payload/Resend adapter is configured and functional).
- Private video delivery (purchase-gated signed URLs for `private-media`) is not yet implemented.
- No custom admin dashboard welcome view (deliberate decision — see Active Context).
- Preview and production share the same Neon database (accepted for demo stage).

## Important Constraints

- Do not modify `app/(payload)/` except for the explicitly planned root-layout fix.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Authentication must remain server-side; never trust client auth state.
- Signup must force `role: "customer"`.
- Runtime Purchases are created through the Stripe webhook. Direct Purchase insertion is permitted only in the guarded demo seed script.
- Public `media` and purchase-gated `private-media` remain separate collections.
- Any future email flow must go through Payload's configured email adapter. The adapter itself is verified (DNS + real delivery confirmed); application email flows (e.g., purchase/confirmation emails) are NOT complete and must not be marked done until implemented and tested.
