# Progress: Move Over

**Status**: **Phase 3 (Payments & Access Control) COMPLETE**. Phases 1 & 2 also complete.
**Latest Commit**: `4748c6e` (2026-08-06).
**Working Tree**: Uncommitted `productContext.md` edits, untracked `media/` image.

**Completed**:

- **Foundation**: `.clinerules` (00-09), Memory Bank, AGENTS.md, Husky + lint-staged (verified), pnpm workspace, `.env.example`.
- **CMS**: 11 collections (Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, Users, Media) with Lexical, drafts, and role-based access (`admin`, `coach`, `customer`).
- **Auth**: Server-side sessions (`getCurrentUser`, HTTP-only cookies), Zod v4 schemas, RHF + server actions, protected dashboard, role enforcement (`access.admin`).
- **Public UI**: Homepage, Programmes listing/detail (depth 3), About (CMS), SEO, Tailwind v4, OKLCH, dark mode, shadcn/ui.
- **Billing**: Stripe singleton (`lib/stripe/client.ts`, API v2026-07-29), Checkout, signed webhook (`Purchases` record), server-side access gating, purchased programmes list, workout viewer.
- **Types**: `payload-types.ts` (730 lines, up-to-date).
- **Docs**: All Memory Bank files updated.

**Next (Phase 4: Infrastructure & Polish)**:

- [ ] GitHub Actions CI/CD.
- [ ] Sentry integration.
- [ ] Media storage: `@payloadcms/storage-s3` (Supabase dev/demo, Cloudflare R2 prod); split `media`/`private-media` collections; add `imageSizes`.
- [ ] Resend email.
- [ ] Testing setup & tests.
- [ ] Loading/Error/Empty states.
- [ ] Responsive polish.
- [ ] Update README.md.

**Storage Plan**:

- Dev/Demo: Supabase Storage (S3-compatible endpoint).
- Client Production: Cloudflare R2 (S3-compatible endpoint).
- Provider independence achieved via `@payloadcms/storage-s3` plugin (single adapter, env-driven config) — not a custom-built abstraction layer.
- Media split: `media` (public, images) + `private-media` (planned, purchase-gated videos).

**Known Issues**:

- README is default boilerplate.
- `app/my-route` commented out (remove or use).
- Storage (Supabase/R2), Sentry, Resend: not yet integrated.
- Media collection currently uses Payload's default local-disk adapter — will break on Vercel deploy (ephemeral fs). Must be fixed before deployment, not just polish.
- `server-only` works via Next.js (no install needed).

**Notes**:

- Do not modify `app/(payload)/`.
- Regenerate types via `pnpm generate:types`.
- Signup forces `role: "customer"` server-side.
- Purchases created only via webhook.
- Auth state server-side only; client never trusted for auth.
- Use `pnpm` exclusively.
