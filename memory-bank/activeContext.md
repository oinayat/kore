# Active Context: Move Over

**Current Status**: Phase 3 (Payments & Access Control) **COMPLETE**. Phase 2 (Auth & Member Experience) **COMPLETE**.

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

**CMS Collections (11)**: Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, Media, Users.

**Access Control**: Role-based (`admin`, `coach`, `customer`); public read for published content; purchases scoped to user; webhook creates records.

**Next Steps (Phase 4: Infrastructure & Polish)**:

1. GitHub Actions CI/CD.
2. Sentry integration.
3. Media storage: install `@payloadcms/storage-s3`, configure against Supabase (dev/demo). Split `media` (public)
   -new `private-media` collection (purchase-gated: `Exercises.video`, `Workouts.video`). Add `imageSizes` (thumbnail/card/hero) + webp to `media`. Cloudflare R2 reserved for client production (same plugin, different env values). Signed-URL delivery for `private-media` deferred to a later video-playback feature.
4. Resend email.
5. Testing setup.
6. Loading/error/empty states.
7. Responsive polish.
8. Update README.md.

**Active Considerations**:

- `payload-types.ts` up-to-date (730 lines).
- Deployment platform flexible (Vercel recommended).
- Media storage: currently on Payload's default local-disk adapter — broken on Vercel (ephemeral fs), must fix before deploy. Migrating to `@payloadcms/storage-s3` (Supabase dev/demo, Cloudflare R2 prod — same plugin, env-only swap). No custom storage abstraction layer needed.
- Media collection split planned: `media` (public) + `private-media` (new, purchase-gated video). `private-media` read access is a placeholder (`isAdminOrCoach`) until signed-URL delivery via dedicated API route is built — deferred decision, tracked here so it isn't silently dropped later.
- Sentry: env vars only, no code integration.
- `stripe-best-practices` agent skill active.
- Auth fully functional; dashboard shows purchased programmes.
- README still boilerplate.
- `app/my-route` commented out.
- Husky pre-commit hook verified.
- CI/CD: GitHub Actions pipeline configured for isolated testing (migrations run on ephemeral service container, never touches production DB). Production deployment strategy and migration execution plan deferred until after local validation is complete.
