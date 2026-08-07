# Active Context: Move Over

**Current Status**: Phase 4 (Infrastructure & Polish) **IN PROGRESS** — media storage + CI/CD done. Phases 1–3 complete.

**Recent Work (Phase 4 — started)**:

- **Media Storage**: `@payloadcms/storage-s3` added; two S3 plugin configs → public `media` (S3__) + new `private-media` (PRIVATE_S3__). `Media` gained imageSizes (thumbnail/card/hero) + webp; `Exercises.video`/`Workouts.video` now upload to `private-media`. First migration baseline `20260807_104411`; `payload-types.ts` regenerated.
- **CI/CD**: GitHub Actions `ci.yml` — lint, type-check, and build jobs; build runs migrations + `pnpm build` on an ephemeral Postgres 16 service container. Migrations excluded from ESLint.
- **Testing**: Vitest 4 + 29 unit tests covering auth schema validation, Checkout session construction, webhook signature verification, purchase-gated access, and idempotent webhook recording; runs as its own CI job.

**Recent Work (Phase 3)**:

- **Stripe Integration**: `lib/stripe/client.ts` (singleton, pinned API v2026-07-29), Checkout flow, signed webhook (`checkout.session.completed` → `Purchases` record).
- **Access Control**: `features/billing/access.ts` (`hasProgrammeAccess`, `getPurchasedProgrammes`); server-side gating only.
- **Member UI**: Dashboard shows purchased programmes; workout viewer at `/dashboard/programmes/[slug]` (gated).
- **Validation**: `pnpm lint`, `tsc`, `build` pass.

**Recent Work (Phase 2)**:

- **Auth**: `lib/auth` (session, schemas, actions); React Hook Form + Zod v4; HTTP-only cookies; `getCurrentUser()` (server-side, `React.cache`).
- **Public Pages**: Programmes listing/detail, About (CMS-driven), Login/Signup.
- **Admin Hardening**: `isAdminOrCoachAdmin` access; customers blocked from `/admin`.

**Completed Phases**:

- **Phase 1**: Project setup (Next.js 16, Payload 3.86, shadcn, Tailwind v4, ESLint, Husky, `.env.example`).
- **Phase 2**: Auth + Public Content.
- **Phase 3**: Payments + Access Control.

**CMS Collections (12)**: Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, Media, PrivateMedia, Users.

**Access Control**: Role-based (`admin`, `coach`, `customer`); public read for published content; purchases scoped to user; webhook creates records.

**Next Steps (Phase 4: Infrastructure & Polish)**:

1. Sentry integration.
2. Resend email.
3. Loading/error/empty states.
4. Responsive polish.
5. Update README.md.

**Deferred**: `private-media` signed-URL delivery via dedicated API route (purchase-gated video playback — Payload read stays admin/coach-only placeholder until built).

**Active Considerations**:

- `payload-types.ts` regenerated with `private-media` + image sizes.
- Deployment platform flexible (Vercel recommended).
- Media storage integrated (`@payloadcms/storage-s3`): public `media` (S3__) + `private-media` (PRIVATE_S3__) buckets — same plugin, provider swap (Supabase dev/demo ↔ Cloudflare R2 client prod) is env-var only. No custom abstraction layer.
- `private-media` read is placeholder (`isAdminOrCoach`); purchase-gated signed-URL delivery via dedicated API route deferred to video-playback feature — tracked so it isn't silently dropped.
- Sentry: env vars only, no code integration.
- `stripe-best-practices` agent skill active.
- Auth fully functional; dashboard shows purchased programmes.
- README still boilerplate.
- `app/my-route` commented out.
- Husky pre-commit hook verified.
- CI/CD: GitHub Actions live (`lint` / `type-check` / `build`). Migrations run on ephemeral Postgres 16 service container (never touches prod DB). Production deployment strategy and migration execution plan deferred until after local validation is complete.
