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
3. Supabase Storage integration for development/demo media.
4. Resend email.
5. Testing setup.
6. Loading/error/empty states.
7. Responsive polish.
8. Update README.md.

**Active Considerations**:

- `payload-types.ts` up-to-date (730 lines).
- Deployment platform flexible (Vercel recommended).
- Media storage: Supabase Storage for dev/demo; Cloudflare R2 reserved for client production delivery.
- Sentry: env vars only, no code integration.
- `stripe-best-practices` agent skill active.
- Auth fully functional; dashboard shows purchased programmes.
- README still boilerplate.
- `app/my-route` commented out.
- Husky pre-commit hook verified.
