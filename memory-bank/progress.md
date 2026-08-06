# Progress

## Project Status

Status: **Phase 3 — Payments & Access Control In Progress (purchase flow done)**

Phase 1 (foundation) and Phase 2 (authentication & member experience) are complete. Phase 3 is underway: the server-side Stripe SDK singleton, the Checkout flow, and the signed webhook that records `Purchases` are implemented and building successfully. Remaining: purchase-based access control, purchased programmes list, workout viewer, and real dashboard data.

Latest reference commit: `4748c6e` (2026-08-06). Working tree contains an uncommitted `productContext.md` edit and an untracked `media/` image.

---

## Completed

### Engineering Foundation

- `.clinerules` structure created with all guidelines (00-core-engineering through 09-definition-of-done)
- Engineering standards, architecture, frontend, backend, UI, security, testing, documentation rules defined
- Memory Bank structure created (projectbrief, productContext, activeContext, systemPatterns, techContext, progress)
- Grounded-docs MCP usage guidelines added to AGENTS.md (commit 2441926)

### Product Documentation

- Project brief, product context, system patterns, technical context — all updated and accurate

### Project Setup

- Next.js 16.2.12 initialized with TypeScript strict mode
- Payload CMS 3.86.0 configured with PostgreSQL adapter
- shadcn/ui (base-lyra style, taupe base color, hugeicons icon library) + Tailwind CSS v4 configured
- ESLint configured (eslint-config-next with core-web-vitals and typescript)
- Prettier configured
- Husky and lint-staged configured (prepare script in package.json)
- `.husky/pre-commit` hook installed (`pnpm exec lint-staged`) and verified working (commit c343601)
- pnpm-workspace.yaml configured with sharp overrides and allowBuilds
- `.env.example` created with all required variables and committed (whitelisted via `!.env.example` in `.gitignore` and `.clineignore`)

### CMS Collections (11 total)

**Fitness Content:** Programmes, Programme Phases, Programme Days, Workouts, Exercises
**Commerce:** Purchases
**Content:** Testimonials, FAQs, Pages
**System:** Users (with roles), Media

### Access Control

- `cms/access/index.ts` — admin, coach, customer role checks
- `isAdminOrCoachAdmin`, `isAdminOrCoach`, `isAdmin`, `isSelf`, `isAdminOrCoachField`, `publicRead` functions, shared `isStaff()` helper
- Public read access for content, admin/coach write
- Purchases: read is admin/coach only, create disabled (Stripe webhook)
- Draft/publish workflow for Programmes and Pages
- Users collection `access.admin: isAdminOrCoachAdmin` — `/admin` panel restricted to admin & coach roles (customers blocked)

### Authentication & Member Experience

- `lib/auth/session.ts` — `getCurrentUser()` server-side session resolver (HTTP-only cookie via Payload `auth({ headers })`, memoized with `React.cache`)
- `lib/auth/schemas.ts` — Zod v4 `loginSchema`, `signupSchema` (password policy: min 8 chars, ≥1 letter, ≥1 number, confirmPassword)
- `lib/auth/actions.ts` — server actions `loginAction`, `signupAction`, `logoutAction` via `@payloadcms/next/auth`; `ActionState` type for `useActionState`
- `components/auth/login-form.tsx`, `components/auth/signup-form.tsx` — React Hook Form + zodResolver + useActionState
- `/login`, `/signup` pages (redirect authed users to `/dashboard`)
- `/dashboard` protected layout (redirects unauthenticated to `/login`) + welcome page
- Signup hardcodes `role: "customer"` server-side with `overrideAccess: true`
- Success redirect to `/dashboard`; logout redirects to `/`
- New shadcn components: `field`, `input`, `label`, `separator`
- New deps: `react-hook-form` ^7.84.0, `@hookform/resolvers` ^5.7.1, `zod` ^4.4.3

### Public Content Pages

- `/programmes` — server-side `payload.find` (published only, sorted by title, depth 1), grid + empty state
- `/programmes/[slug]` — depth 3 (phases → days → workouts), `populated<T>()` type guard, `notFound()`, empty states
- `/about` — Pages collection by slug `about`, renders Lexical `RichText`, `notFound()` fallback

### Public Frontend

- App layout with header (logo, nav, sign in) and footer
- Homepage with hero section, feature cards, CTA section
- Brand identity: "Move Over" — Personal Training & Fitness Coaching
- Tailwind CSS v4 with OKLCH color system and dark mode
- Fonts: Geist Sans, Geist Mono, JetBrains Mono
- shadcn/ui Button component using @base-ui/react

### Generated Types

- `payload-types.ts` generated (730 lines) — up-to-date with current collections

### Phase 3 Kickoff (2026-08-06)

- `lib/stripe/client.ts` — server-side Stripe SDK singleton (`server-only`, fails fast if `STRIPE_SECRET_KEY` missing, pins API `2026-07-29.dahlia`, `typescript: true`)
- Added dependency `stripe` ^22.4.0
- `stripe-best-practices` agent skill (`.agents/skills/stripe-best-practices/`) with payments/billing/connect/tax/treasury/security references + `skills-lock.json`
- `AGENTS.md` updated with "read the docs first" rule blocks (Next.js, React, Payload, shadcn/ui, React Hook Form, Zod)
- `.clinerules/` refined and condensed (00-core-engineering → 09-definition-of-done)
- `productContext.md` updated with UX rules (≤3 primary dashboard actions, plain language, immediate feedback) and explicit no-messaging / no-live-chat constraints (uncommitted)

---

## In Progress

- Phase 3: Payments & Access Control — Stripe SDK singleton done; checkout, webhooks, purchase access pending

---

## Remaining

### Phase 3: Payments & Access Control

- [x] Stripe SDK singleton (`lib/stripe/client.ts`)
- [x] Stripe checkout integration (server-side, isolated layer)
- [x] Webhook handler (verify signature, create Purchases record)
- [ ] Purchase-to-access flow
- [ ] Purchased programmes list (member area)
- [ ] Workout viewer (member area, behind access control)
- [ ] Replace dashboard placeholder with real member data

### Phase 4: Infrastructure & Polish

- [x] Install Husky git hooks (pre-commit with lint-staged, verified in commit c343601)
- [ ] GitHub Actions CI/CD
- [ ] Sentry monitoring integration
- [ ] Cloudflare R2 storage integration
- [ ] Resend email integration
- [ ] Testing infrastructure
- [ ] Tests
- [ ] Loading states
- [ ] Error states
- [ ] Empty states
- [ ] Responsive polish
- [ ] Update README.md (currently default Next.js boilerplate)

---

## Known Issues

- README.md is still the default Next.js boilerplate — needs updating with project-specific documentation
- `app/my-route/route.ts` is a commented-out example route — can be removed or used as a template
- Cloudflare R2 is configured in `.env.example` but not yet implemented in `payload.config.ts`
- Sentry is configured in `.env.example` but not yet integrated in code
- Stripe is configured in `.env.example`; the SDK singleton, Checkout flow, and webhook handler are implemented — purchase-based access control is not yet implemented
- `media/` at repo root contains an untracked downloaded image (hero placeholder) — decide whether to use it in the homepage or remove/ignore it before committing
- Dashboard is still a placeholder welcome page — real purchased programmes list comes in Phase 3
- `server-only` resolves via Next.js compiled dependency — no explicit install required (confirmed working)

---

## Important Notes

- Do not modify `app/(payload)/` files — they are auto-generated by Payload
- All CMS content should be structured using the CMS admin panel
- Follow `.clinerules` and Memory Bank documentation
- `payload-types.ts` is auto-generated — regenerate with `pnpm generate:types` after collection changes
- The `role` field on Users has create/update access restricted to admin only
- Signup uses `overrideAccess: true` to provision standard customer accounts, but role is always `customer` server-side (never from client input)
- Purchases collection create access is disabled — purchases are created via Stripe webhook
- Auth state is resolved server-side via `getCurrentUser()` — client state is never trusted for authorization
- Use `pnpm` as the package manager (not npm or yarn)
