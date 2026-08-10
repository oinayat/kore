# Active Context

## Current Focus

Phase 5 complete. Admin/seed/branding queue: **branding ✅ done, Preview ✅ done, Email/Resend config ✅ done (delivery untested)**, **Unsplash/Pexels seed images ❌ remaining**. Then Phase 4B.

### Next — Unsplash/Pexels Seed Images (only remaining queued task)

Decide remote URL storage for seed imagery (prefer remote URLs over local uploads; placeholders currently generated in-memory via sharp in `scripts/seed/lib/media.ts` — solid-colour PNGs).

### Email / Resend — configuration done, delivery pending

`@payloadcms/email-resend` is installed and Payload is configured with the Resend adapter (`payload.config.ts` → `email: resendAdapter(...)`, from name "Kore"); `RESEND_API_KEY` + `EMAIL_FROM_ADDRESS` are documented in `.env.example`. **Still pending**: DNS verification for the `kore.work.gd` domain, real delivery testing, and any application email flows — there are zero `sendEmail` calls and purchases send no emails.

### After — Phase 4B (Infrastructure & Polish)

1. Signed-URL delivery for private videos (recurring Active Issue) — purchase-gated streaming for `private-media`.
2. Sentry integration.
3. Resend email follow-through: finish DNS verification (`kore.work.gd`), verify real delivery, then implement application email flows (e.g., purchase emails).
4. Loading, error, and empty states.
5. Responsive polish.
6. Update README.md (remove boilerplate).

Optional Phase 5 follow-up: manual admin walkthrough (Globals, Pages builder, collections, branding).

## Important Decisions

- Rebranded the product to **Kore** across the working tree (visible branding + internal naming: package name, example DB name, seed emails/social URLs, admin logo). The prior working title is no longer referenced anywhere in the codebase; Git history is intentionally preserved and left untouched — all changes apply only from this commit forward.
- **Branding done**: centralized KORE brand system — `components/brand/marks.tsx` (tokens/geometry/marks, single source of truth) + `components/brand/icon-svg.ts`; Next.js `app/icon.tsx` / `app/apple-icon.tsx`; `SiteHeader` wordmark; minimal Payload admin branding (custom `Logo`/`Icon` under `cms/admin/components/`, `— Kore Admin` title suffix, admin favicon via `/icon`). Deliberately **not** building a custom admin dashboard welcome view.
- **Email configured at the Payload layer only**: `@payloadcms/email-resend` + `resendAdapter` in `payload.config.ts`, env vars prepared in `.env.example`. Delivery is blocked on DNS verification (`kore.work.gd`) and is untested; application email flows (e.g., purchase receipts) are deliberately not implemented yet.
- **Payload Live Preview done**: `admin.livePreview` in `payload.config.ts` (pages collection, home→`/` mapping), `RefreshRouteOnSave` wired into `app/(app)/layout.tsx`, `CmsPage` reads with `draft: true`.
- Phase 5 must be completed before returning to Phase 4B infrastructure work.
- `NutritionGuides` is public content and is not purchase-gated.
- `Enquiries` supports public submission; admin/coach users manage enquiries.
- `Pages` uses a block-based layout for flexible CMS-managed pages.
- Public `media` and private `private-media` remain separate collections.
- Authentication and programme access remain server-side only.
- Runtime `Purchases` are created by the Stripe webhook. Direct creation is a seed-only exception.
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
