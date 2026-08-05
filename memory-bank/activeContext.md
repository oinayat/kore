# Active Context

## Current Focus

Phase 1 is complete: CMS collections created, public layout built, and project foundation established. The project is ready to move into Phase 2 (authentication and member experience).

Project status verified at commit `d50e63d` (2026-07-28): working tree clean, husky pre-commit hook installed and verified, `.env.example` committed as a safe template.

---

## Current Phase

Phase 1: Project Foundation — **Complete**

### Completed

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
  - `isAdminOrCoach` — admin and coach roles have full content access
  - `isAdmin` — admin-only access
  - `isSelf` — customers scoped to their own data
  - `isAdminOrCoachField` — field-level access for admin/coach
  - `publicRead` — public read for published content, admin/coach full access
- Fitness Content, Commerce, and Content collections use `isAdminOrCoach` for write operations
- Purchases collection: read is admin/coach only, create is disabled (handled by Stripe webhook)
- Media collection: public read access
- Programmes and Pages have draft/publish workflow via `versions.drafts: true`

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
│   │   ├── layout.tsx      # Root layout with header/footer
│   │   ├── page.tsx        # Homepage
│   │   └── globals.css     # Tailwind + design tokens
│   ├── (payload)/          # Auto-generated CMS admin (do not modify)
│   └── my-route/           # Example route (commented out)
├── cms/
│   ├── access/             # Role-based access control
│   ├── collections/        # 11 CMS collections
│   └── hooks/              # (empty)
├── components/
│   └── ui/                 # shadcn/ui components
├── lib/
│   └── utils.ts            # cn() utility
├── memory-bank/            # Project memory
├── payload.config.ts       # Payload configuration
├── payload-types.ts        # Generated types (731 lines)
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

### Phase 2: Authentication & Member Experience

1. Build auth routes (login, signup) using Payload auth
2. Build member dashboard layout
3. Build programme listing page (public, server-side data)
4. Build programme detail page (public, server-side data)
5. Build about page (using Pages CMS collection)

### Phase 3: Payments & Access Control

1. Integrate Stripe checkout
2. Build webhook handler for purchase confirmation
3. Implement purchase-to-access flow
4. Build purchased programmes list (member area)
5. Build workout viewer (member area)

### Phase 4: Infrastructure & Polish

1. Set up GitHub Actions CI/CD
2. Add Sentry monitoring
3. Configure testing infrastructure
4. Add loading, error, and empty states
5. Responsive polish

---

## Active Considerations

- `payload-types.ts` is generated and up-to-date (731 lines, matches current collections)
- Deployment platform still flexible (Vercel recommended for Next.js + Payload)
- Database hosting to be decided during deployment phase
- Media storage strategy: Cloudflare R2 configured in .env.example but not yet implemented in payload.config.ts
- No Sentry integration in code yet (only env vars)
- No Stripe integration in code yet (only env vars and Purchases collection)
- No auth routes built yet (login/signup pages referenced in layout but not created)
- No programme listing/detail pages built yet (links in layout/page point to /programmes and /about)
- No member dashboard built yet
- README.md is still the default Next.js boilerplate — needs updating
- `app/my-route/route.ts` is a commented-out example route
- Husky pre-commit hook is installed (`pnpm exec lint-staged`) and verified working
