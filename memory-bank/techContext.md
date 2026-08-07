# Tech Context: Move Over

**Stack**: Next.js 16.2.12, Payload CMS 3.86.0, React 19.2.4, TypeScript 5 (strict), pnpm, PostgreSQL, Tailwind CSS v4, shadcn/ui (base-lyra, taupe, hugeicons), Zod v4, React Hook Form, TanStack Query, Stripe ^22.4.0.

**Configuration**:

- **Next.js**: `withPayload` integration; route groups `app/(app)/` (public/auth), `app/(payload)/` (CMS admin).
- **TypeScript**: `strict: true`, `noEmit: true`, path aliases `@/*`, `@payload-config`.
- **Payload**: Lexical rich text, PostgreSQL adapter, Sharp image processing, 11 collections, types generated to `payload-types.ts` (730 lines).
- **Styling**: Tailwind v4, OKLCH colors, dark mode, Geist/JetBrains fonts.
- **Forms**: RHF + Zod v4 (shared schemas), `useActionState` for server actions.

**Key Integrations**:

- **Auth**: Payload built-in (email/password), `getCurrentUser()` (server-side, `React.cache`), HTTP-only cookies. Roles: `admin`, `coach` (full access), `customer` (own data).
- **Payments**: Stripe singleton (`lib/stripe/client.ts`, pinned API v2026-07-29), Checkout + Webhook (`checkout.session.completed` → `Purchases`). Access granted via server-side verified records only.
- **Storage**: Supabase Storage (development/demo media), Cloudflare R2 (client production delivery).
- **Email**: Resend (env vars set, not integrated).
- **Monitoring**: Sentry (env vars set, not integrated).
- **Analytics**: PostHog (planned).

**Environment**: `.env.example` defines all secrets (DB, Payload, Stripe, R2, Resend, Sentry, URLs). Never commit secrets.
Storage configuration:

- Supabase Storage credentials/configuration are used for development and demonstrations.
- Cloudflare R2 configuration remains reserved for client production delivery.

**Scripts**:

- `pnpm dev` (dev server), `pnpm build` (prod), `pnpm start` (prod), `pnpm lint`, `pnpm lint:fix`, `pnpm generate:types`, `pnpm prepare` (Husky).
- **Pre-commit**: Husky + lint-staged (ESLint + Prettier).

**Decisions**:

- Next.js + Payload for full-stack.
- PostgreSQL for data integrity.
- Tailwind + shadcn for UI consistency.
- Server-side auth & payments enforcement.
- Supabase Storage used for development/demo media.
- Cloudflare R2 reserved for client production delivery.
- Resend/Sentry pending integration.
- Vercel recommended for deployment.

**Workflow**: Understand patterns → Implement → Validate locally → Lint/Build → Update docs → Update Memory Bank.
