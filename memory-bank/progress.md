# Progress: Move Over

**Status**: **Phase 4 (Infrastructure & Polish) IN PROGRESS** — media storage + CI/CD done. Phases 1–3 complete.
**Latest Commit**: `0128964` (2026-08-07).
**Working Tree**: Clean.

**Completed**:

- **Foundation**: `.clinerules` (00-09), Memory Bank, AGENTS.md, Husky + lint-staged (verified), pnpm workspace, `.env.example`.
- **CMS**: 12 collections (Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, Users, Media, PrivateMedia) with Lexical, drafts, and role-based access (`admin`, `coach`, `customer`).
- **Auth**: Server-side sessions (`getCurrentUser`, HTTP-only cookies), Zod v4 schemas, RHF + server actions, protected dashboard, role enforcement (`access.admin`).
- **Public UI**: Homepage, Programmes listing/detail (depth 3), About (CMS), SEO, Tailwind v4, OKLCH, dark mode, shadcn/ui.
- **Billing**: Stripe singleton (`lib/stripe/client.ts`, API v2026-07-29), Checkout, signed webhook (`Purchases` record), server-side access gating, purchased programmes list, workout viewer.
- **Storage**: `@payloadcms/storage-s3` for public `media` (S3__) + new `private-media` (PRIVATE_S3__); `media` imageSizes (thumbnail/card/hero) + webp; `Exercises.video`/`Workouts.video` now gated via `private-media`. First migration baseline `20260807_104411`; ESLint excludes `migrations/**`.
- **CI/CD**: GitHub Actions `ci.yml` — lint, type-check, and build; build runs migrations against ephemeral Postgres 16 service container (never touches prod DB).
- **Testing**: Vitest 4 (node env) + 29 unit tests — auth validation (`lib/auth/schemas`), billing (`client`, `access`, `webhook`); wired into CI as its own job.
- **Types**: `payload-types.ts` regenerated (incl. `private-media` + image sizes).
- **Docs**: All Memory Bank files updated.

**Next (Phase 4: Infrastructure & Polish)**:

- [ ] Sentry integration.
- [ ] Resend email.
- [ ] Loading/Error/Empty states.
- [ ] Responsive polish.
- [ ] Update README.md.
- [ ] `private-media` signed-URL delivery (video playback feature).

**Storage Plan**:

- Implemented via `@payloadcms/storage-s3` (single S3-compatible adapter).
- Dev/Demo: Supabase Storage; Client Production: Cloudflare R2 — provider swap is env-var only, no custom abstraction.
- Two collections: `media` (public, images) + `private-media` (purchase-gated videos).

**Known Issues**:

- README is default boilerplate.
- `app/my-route` commented out (remove or use).
- Sentry, Resend: not yet integrated.
- `private-media` customer delivery not built — Payload read is admin/coach only (placeholder); signed-URL API route deferred to video-playback feature.
- `server-only` works via Next.js (no install needed).

**Notes**:

- Do not modify `app/(payload)/`.
- Regenerate types via `pnpm generate:types`.
- Signup forces `role: "customer"` server-side.
- Purchases created only via webhook.
- Auth state server-side only; client never trusted for auth.
- Use `pnpm` exclusively.
