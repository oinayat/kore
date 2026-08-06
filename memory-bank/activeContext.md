# Active Context

## Current Focus

Phase 2 is complete: authentication (login/signup/logout), protected member dashboard, and public content pages (programmes listing/detail, about) are all built.

Phase 3 (payments & access control) is complete: the Stripe SDK singleton, Checkout flow, signed webhook (records `Purchases`), purchase-to-access checks, purchased-programmes dashboard, and the member workout viewer are all implemented in `features/billing/` and building successfully.

Project status: working tree has an uncommitted `productContext.md` edit (UX rules + no-messaging/no-live-chat constraints) and an untracked `media/` image. `.env.example` remains committed as a safe template.

---

## Current Phase

Phase 3: Payments & Access Control — **Complete**

Phase 2: Authentication & Member Experience — **Complete**

### Completed in Phase 2 (commits `3936df7` → `c15164c`, 2026-08-05)

#### Authentication Foundation

- `lib/auth/session.ts` — `getCurrentUser()`: server-side source of truth for auth. Calls `payload.auth({ headers })` (reads HTTP-only cookie via `next/headers`), memoized per render with `React.cache`, returns typed `CurrentUser` (`id`, `email`, `name`, `role`). Guarded by `server-only` (resolved via Next.js compiled dependency — no explicit install needed).
- `lib/auth/schemas.ts` — Zod v4 schemas shared client/server: `loginSchema`, `signupSchema` (password policy: min 8 chars, ≥1 letter, ≥1 number, confirmPassword refine). Uses Zod v4 API: top-level `z.email()` and `{ error }` param instead of `message`.
- `lib/auth/actions.ts` — server actions `loginAction`, `signupAction`, `logoutAction` using `@payloadcms/next/auth` `login`/`logout` helpers. `ActionState` type (`errors` fieldErrors + `message`) for `useActionState`. Signup hardcodes `role: "customer"` server-side with `overrideAccess: true` (never accepted from client input). Success redirects to `/dashboard`; logout redirects to `/`.
- `components/auth/login-form.tsx`, `components/auth/signup-form.tsx` — client components combining React Hook Form + `zodResolver` (client validation) with `useActionState` (server action state). Uses shadcn `Field`, `FieldLabel`, `FieldError`, `Input`, `Button`. Pending states, `role="alert"` server errors, `aria-invalid`, `noValidate` (RHF owns validation).
- `app/(app)/login/page.tsx`, `app/(app)/signup/page.tsx` — server components; redirect already-authenticated users to `/dashboard`.
- `app/(app)/dashboard/layout.tsx` — protected member shell: `getCurrentUser()` check on every request, redirects unauthenticated users to `/login`. Shows user name/email, dashboard link, sign-out form.
- `app/(app)/dashboard/page.tsx` — placeholder welcome page (purchased programmes come in Phase 3).

#### Public Content Pages

- `app/(app)/programmes/page.tsx` — server-side `payload.find` on `programmes` with `draft: false`, `sort: "title"`, `depth: 1`. Grid of cards linking to detail pages, price display (`$X.XX` or "Free"), empty state.
- `app/(app)/programmes/[slug]/page.tsx` — programme detail with `depth: 3` to populate phases → days → workouts. Local `populated<T>()` type guard filters unpopulated numeric relationship IDs. `notFound()` for unknown slugs, empty states for phases/days/workouts.
- `app/(app)/about/page.tsx` — fetches `pages` collection by slug `about` (published only), renders Lexical content via `RichText` from `@payloadcms/richtext-lexical/react`. `notFound()` if the CMS page doesn't exist.

#### Admin Panel Hardening

- `cms/access/index.ts` — new `isAdminOrCoachAdmin` (admin-panel access shape, not a collection `Access`), shared `isStaff()` helper extracted.
- `cms/collections/Users.ts` — `access.admin: isAdminOrCoachAdmin` restricts the `/admin` panel to admin and coach roles; customers can no longer enter the Payload admin UI.

#### Dependencies Added

- `react-hook-form` ^7.84.0, `@hookform/resolvers` ^5.7.1, `zod` ^4.4.3
- New shadcn components: `field.tsx`, `input.tsx`, `label.tsx`, `separator.tsx`

### Completed in Phase 3 kickoff (commits `1dd3b13` → `4748c6e`, 2026-08-06)

#### Stripe SDK Singleton

- `lib/stripe/client.ts` — server-side Stripe client singleton. Guarded by `server-only`, throws if `STRIPE_SECRET_KEY` is missing, and pins the Stripe API version to `2026-07-29.dahlia` (with `typescript: true`) to prevent breaking changes. Exports the shared `stripe` instance for all payment operations.
- Added dependency `stripe` ^22.4.0.

#### Agent Tooling & Rules

- `stripe-best-practices` agent skill added at `.agents/skills/stripe-best-practices/` (`SKILL.md` + references for payments, billing, connect, tax, treasury, security). Registered in `skills-lock.json`.
- `AGENTS.md` updated with "read the docs first" rule blocks for Next.js, React, Payload, shadcn/ui, React Hook Form, and Zod.
- `.clinerules/` (00-core-engineering → 09-definition-of-done) refined and condensed to concise, actionable rules.

#### Completed in Phase 3: Purchase Flow (checkout + webhook)

- `features/billing/types.ts` — shared billing types (`PurchaseStatus`, `CreateCheckoutSessionInput`, `CheckoutSessionResult`)
- `features/billing/client.ts` — Stripe integration: `createCheckoutSession()` (Checkout Sessions, dynamic payment methods, `integration_identifier` tag) and `constructWebhookEvent()` (signature verification)
- `features/billing/webhook.ts` — `handleWebhookEvent()` records `Purchases` on `checkout.session.completed`, idempotently via `overrideAccess: true`
- `features/billing/actions.ts` — `checkoutAction(programmeId)` server action (auth + programme checks → redirects to Stripe)
- `features/billing/components/checkout-form.tsx` — buy form on the programme detail page
- `app/api/stripe/webhook/route.ts` — signed webhook endpoint (`runtime = "nodejs"`); cancel returns to the programme page
- `app/(app)/checkout/success/page.tsx` — success confirmation page
- Removed the empty `app/(app)/checkout/cancel` dir
- Verified: `pnpm lint` ✓, `pnpm build` ✓ (routes `/api/stripe/webhook`, `/checkout/success`)

#### Completed in Phase 3: Member Content (access + dashboard + viewer)

- `features/billing/access.ts` — purchase-to-access: `getPurchasedProgrammes(userId)` and `hasProgrammeAccess(userId, programmeId)` query `purchases` (status `completed`) scoped to the authenticated user with `overrideAccess: true`
- `features/programmes/components/programme-content.tsx` — shared phases → days → workouts renderer (with `populated<T>()` filter) used by both the public page and the member viewer
- `app/(app)/dashboard/programmes/[slug]/page.tsx` — member workout viewer: auth via `getCurrentUser`, published programme lookup, `hasProgrammeAccess` gate (`notFound()` if not purchased), renders `ProgrammeContent`
- `app/(app)/dashboard/page.tsx` — replaced placeholder with "Your Programmes" list (purchased programmes cards + empty state linking to `/programmes`)
- Refactored `app/(app)/programmes/[slug]/page.tsx` to render `<ProgrammeContent>` (no behaviour change)
- Member access is server-side only (never client-trusted): access = a completed `Purchases` record for the authenticated user
- Verified: `pnpm lint` ✓, `pnpm exec tsc --noEmit` ✓, `pnpm build` ✓ (new route `/dashboard/programmes/[slug]`)

### Phase 1 (previously completed)

- `.clinerules` and Memory Bank structure created
- Next.js 16.2.12 + Payload CMS 3.86.0 initialized
- shadcn/ui (base-lyra style, taupe base color, hugeicons icon library) with Tailwind CSS v4 configured
- PostgreSQL adapter configured
- ESLint and TypeScript strict mode configured
- Husky and lint-staged configured (prepare script in package.json)
- `.husky/pre-commit` hook installed with `pnpm exec lint-staged` — verified working (commit c343601)
- Prettier configured
- `.env.example` created with all required variables and committed (whitelisted in `.gitignore` via `!.env.example`)

### CMS Collections Created (11 total)

**Fitness Content group:**

- `Programmes` — Fitness programmes with title, slug, description (richText), price, coverImage, phases relationship
- `Programme Phases` — Phases within a programme (title, description, order, days relationship)
- `Programme Days` — Days within a phase (title, dayNumber, workouts relationship)
- `Workouts` — Workout sessions with title, description, video (upload), videoUrl (external), duration, exercises relationship
- `Exercises` — Exercise definitions with name, description, sets, reps, restTime, video, image

**Commerce group:**

- `Purchases` — Payment records with user relationship, programme relationship, stripePaymentId, amount, status (pending/completed/refunded/failed)

**Content group:**

- `Testimonials` — Client testimonials (name, role, content, image, featured)
- `FAQs` — Frequently asked questions (question, answer, order)
- `Pages` — Editable CMS pages (title, slug, content)

**System:**

- `Media` — File upload collection (alt field, public read access)
- `Users` — Authentication collection with role field (admin/coach/customer), name field

### Access Control

- `cms/access/index.ts` created with role-based access functions:
  - `isAdminOrCoachAdmin` — admin-panel access (restricts `/admin` to admin/coach)
  - `isAdminOrCoach` — admin and coach roles have full content access
  - `isAdmin` — admin-only access
  - `isSelf` — customers scoped to their own data
  - `isAdminOrCoachField` — field-level access for admin/coach
  - `publicRead` — public read for published content, admin/coach full access
  - Shared `isStaff()` helper (admin or coach)
- Fitness Content, Commerce, and Content collections use `isAdminOrCoach` for write operations
- Purchases collection: read is admin/coach only, create is disabled (handled by Stripe webhook)
- Media collection: public read access
- Programmes and Pages have draft/publish workflow via `versions.drafts: true`
- Users collection `access.admin: isAdminOrCoachAdmin` — admin & coach roles can enter `/admin`; customers are blocked from the Payload admin UI

### Public Frontend

- App layout (`app/(app)/layout.tsx`) with header (logo, nav links, sign in), footer, site metadata
- Homepage (`app/(app)/page.tsx`) with hero section, feature cards, CTA section
- Navigation links to Programmes, About, Sign In
- Brand identity: "Move Over" — Personal Training & Fitness Coaching
- Tailwind CSS v4 with custom design tokens (OKLCH color system, dark mode support)
- Fonts: Geist Sans, Geist Mono, JetBrains Mono
- shadcn/ui Button component using @base-ui/react

### Environment

- `.env.example` created with all required variables:
  - Database: DATABASE_URL
  - Payload: PAYLOAD_SECRET, PAYLOAD_PUBLIC_SERVER_URL
  - Stripe: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  - Cloudflare R2: R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_ENDPOINT, R2_PUBLIC_URL
  - Resend: RESEND_API_KEY
  - Sentry: SENTRY_DSN, SENTRY_ENABLED
  - Next.js: NEXT_PUBLIC_SITE_URL

### Project Structure

```
move-over/
├── app/
│   ├── (app)/              # Public frontend
│   │   ├── layout.tsx      # Root layout with header/footer, sign in link
│   │   ├── page.tsx        # Homepage
│   │   ├── login/          # Sign in page (redirects authed users to /dashboard)
│   │   ├── signup/         # Create account page
│   │   ├── dashboard/      # Protected member area (layout + welcome page)
│   │   ├── programmes/     # Public programme listing page (+ [slug] detail)
│   │   ├── about/          # Public about page (from Pages CMS collection)
│   │   └── globals.css     # Tailwind + design tokens
│   ├── (payload)/          # Auto-generated CMS admin (do not modify)
│   └── my-route/           # Example route (commented out)
├── cms/
│   ├── access/             # Role-based access control
│   ├── collections/        # 11 CMS collections
│   └── hooks/              # (empty)
├── components/
│   ├── auth/               # login-form, signup-form (client, RHF + useActionState)
│   └── ui/                 # shadcn/ui: button, field, input, label, separator
├── lib/
│   ├── auth/               # session (getCurrentUser), schemas (Zod), actions (server)
│   ├── stripe/             # Stripe client singleton (lib/stripe/client.ts)
│   └── utils.ts            # cn() utility
├── memory-bank/            # Project memory
├── payload.config.ts       # Payload configuration
├── payload-types.ts        # Generated types (730 lines)
├── next.config.ts          # Next.js config with Payload
├── tsconfig.json           # TypeScript strict mode
├── components.json         # shadcn/ui config (base-lyra, taupe, hugeicons)
├── eslint.config.mjs       # ESLint config
├── postcss.config.mjs      # PostCSS config
├── pnpm-workspace.yaml     # pnpm workspace config
└── .env.example            # Environment template
```

---

## Next Steps

### Phase 3: Payments & Access Control

1. [x] Build Stripe Checkout flow using the initialized SDK singleton (`lib/stripe/client.ts`, server-side, isolated layer)
2. [x] Build webhook handler for purchase confirmation (verify signature, create Purchases record)
3. [x] Implement purchase-to-access flow (grant member access on completed purchase)
4. [x] Build purchased programmes list (member area, uses Purchases relation)
5. [x] Build workout viewer (member area, behind purchase access control)
6. [x] Replace dashboard placeholder welcome content with real member data

Phase 3 complete.

### Phase 4: Infrastructure & Polish

1. Set up GitHub Actions CI/CD
2. Add Sentry monitoring integration
3. Configure Cloudflare R2 storage in payload.config.ts
4. Add Resend email integration
5. Configure testing infrastructure
6. Add loading, error, and empty states
7. Responsive polish
8. Update README.md (still default Next.js boilerplate)

---

## Active Considerations

- `payload-types.ts` is generated and up-to-date (730 lines, matches current collections)
- `server-only` used in `lib/auth/session.ts` resolves via Next.js compiled dependency — no explicit install needed (confirmed)
- Deployment platform still flexible (Vercel recommended for Next.js + Payload)
- Database hosting to be decided during deployment phase
- Media storage strategy: Cloudflare R2 configured in .env.example but not yet implemented in payload.config.ts
- No Sentry integration in code yet (only env vars)
- Stripe SDK singleton + Checkout flow + signed webhook (records `Purchases`) implemented in `features/billing/`; purchase-based access control (workout gating) is still pending
- `stripe-best-practices` agent skill added to guide Stripe integration decisions
- Dashboard shows the user's purchased programmes (server-rendered via `features/billing/access`); the member workout viewer is at `/dashboard/programmes/[slug]`
- Auth is fully working: login/signup/logout, HTTP-only cookie session, protected dashboard, public content pages (programmes, about)
- README.md is still the default Next.js boilerplate — needs updating
- `app/my-route/route.ts` is a commented-out example route
- Husky pre-commit hook is installed (`pnpm exec lint-staged`) and verified working
