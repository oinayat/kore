# Technical Context

## Technology Philosophy

The project uses modern, production-ready technologies with a focus on:

- maintainability
- scalability
- developer experience
- performance
- security
- ecosystem maturity

Prefer official documentation and stable solutions.

Avoid unnecessary dependencies and complexity.

---

# Application Framework

## Next.js

The application uses **Next.js 16.2.12** as the primary web application framework.

Responsibilities:

- application routing
- rendering strategies
- server-side capabilities
- frontend architecture
- application structure

Preferred approach:

- Server Components by default
- Client Components only when required
- modern Next.js patterns
- official framework capabilities where appropriate

### Next.js Configuration

`next.config.ts` uses `withPayload` from `@payloadcms/next/withPayload` to integrate Payload CMS with Next.js.

### Route Groups

- `app/(app)/` — Public-facing routes (marketing, content)
- `app/(payload)/` — Auto-generated Payload CMS admin
- `app/my-route/` — Example custom route (commented out)

---

# Programming Language

## TypeScript

The project uses **TypeScript 5** with strict type safety.

Goals:

- predictable code
- safer refactoring
- better developer experience
- clear application boundaries

Types should represent real business concepts.

### TypeScript Configuration

- `strict: true`
- `noEmit: true`
- Path aliases: `@/*` → `./*`, `@payload-config` → `./payload.config.ts`
- Module resolution: `bundler`

---

# React

## React 19.2.4

The project uses React 19.2.4 (with `react` and `react-dom`).

---

# Package Manager

## pnpm

The project uses **pnpm** as the package manager.

Configuration in `pnpm-workspace.yaml`:

- `allowBuilds` for sharp, unrs-resolver, esbuild, workerd
- `overrides` for sharp: "0.35.3"

---

# CMS and Backend Platform

## Payload CMS

The project uses **Payload CMS 3.86.0** as the CMS and backend platform.

Responsibilities:

- content management
- administrative interface
- structured content
- authentication capabilities
- backend functionality

Payload supports business workflows without forcing poor architecture decisions.

### Payload Configuration

`payload.config.ts` configures:

- Admin panel with Users collection as the auth user
- Import map with base directory
- 11 collections (Users, Media, Programmes, Programme Phases, Programme Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages)
- Lexical rich text editor
- PostgreSQL adapter
- Sharp for image processing
- TypeScript type generation to `payload-types.ts`

### Generated Types

`payload-types.ts` is auto-generated (730 lines) and reflects the current collection structure.

Regenerate with: `pnpm generate:types`

---

# Database

## PostgreSQL

The project uses **PostgreSQL** as the primary database via `@payloadcms/db-postgres`.

Connection string: `process.env.DATABASE_URL`

Database design should prioritize:

- data integrity
- clear relationships
- maintainability
- performance

Database changes should be intentional and documented.

---

# Data Management

## TanStack Query

TanStack Query is used for application server-state management where interactive experiences require it.

Use cases:

- authenticated dashboards
- user-specific data
- mutations
- background synchronization
- interactive application flows

Do not use it unnecessarily for static public content.

---

# UI Framework

## Tailwind CSS

The project uses **Tailwind CSS v4** for styling.

Goals:

- consistent styling
- maintainable design patterns
- efficient development

Use design tokens and reusable patterns.

### Configuration

- `postcss.config.mjs` uses `@tailwindcss/postcss`
- `globals.css` imports `tailwindcss`, `tw-animate-css`, and `shadcn/tailwind.css`
- Custom variant: `@custom-variant dark (&:is(.dark *))`
- Theme tokens defined in `@theme inline` block

---

# Component System

## shadcn/ui

The project uses **shadcn/ui** as the component foundation.

Configuration in `components.json`:

- Style: `base-lyra`
- Base color: `taupe`
- Icon library: `hugeicons`
- CSS variables: enabled
- RSC: true

The project should:

- customize components
- create a unique visual identity
- maintain reusable UI primitives

Do not rely on default styling without adapting it to the product.

### @base-ui/react

The Button component uses `@base-ui/react` (version 1.6.0) as the underlying primitive.

### Icon Libraries

- `@hugeicons/react` (v1.1.9) — React icon components
- `@hugeicons/core-free-icons` (v4.2.3) — Free icon set
- `@phosphor-icons/react` (v2.1.10) — Alternative icon library

---

# Forms and Validation

Preferred tools:

- React Hook Form (`react-hook-form` ^7.84.0)
- `@hookform/resolvers` ^5.7.1 (zodResolver)
- Zod v4 (`zod` ^4.4.3)

Use shared validation schemas where appropriate.

Zod v4 is used with its current API: top-level `z.email()`, `z.string()`, and the `{ error }` option (rather than the deprecated `message`).

Validation should exist at both:

- user interaction level
- server boundary level

Auth schemas live in `lib/auth/schemas.ts` and are shared by client forms (RHF zodResolver) and server actions (`safeParse`).

---

# Payments

## Stripe

Stripe is used for payment functionality.

Dependency: `stripe` ^22.4.0.

A single server-side Stripe client singleton is defined in `lib/stripe/client.ts`:

- Guarded by `server-only` so it is never imported from client code.
- Throws at import time if `STRIPE_SECRET_KEY` is missing (fails fast).
- Pins the Stripe API version to `2026-07-29.dahlia` with `typescript: true`.
- Exports the shared `stripe` instance used by all payment operations.

A `stripe-best-practices` agent skill (`.agents/skills/stripe-best-practices/`) provides integration guidance for payments, billing, connect, tax, treasury, and security.

Environment variables:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

Payment flows must handle:

- secure checkout
- webhook verification
- purchase confirmation
- access control
- payment failures

Never trust client-side payment state.

### Purchases Collection

The `Purchases` collection tracks:

- user relationship
- programme relationship
- stripePaymentId
- amount
- status (pending/completed/refunded/failed)

Create access is disabled (`() => false`) — purchases are created via Stripe webhook.

---

# File Storage

## Cloudflare R2

Cloudflare R2 is configured for scalable media storage.

Environment variables:

- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `R2_ENDPOINT`
- `R2_PUBLIC_URL`

Potential use cases:

- workout videos
- images
- downloadable resources

Media handling should consider:

- access control
- performance
- organization
- scalability

**Note**: R2 is configured in `.env.example` but not yet implemented in `payload.config.ts`.

---

# Email

## Resend

Resend is used for transactional email capabilities.

Environment variable: `RESEND_API_KEY`

Potential use cases:

- account emails
- notifications
- transactional communication

Email sending should be isolated behind clear service boundaries.

---

# Monitoring and Observability

## Sentry

Sentry is used for application monitoring and error tracking.

Environment variables:

- `SENTRY_DSN`
- `SENTRY_ENABLED`

Purpose:

- detect production issues
- understand failures
- improve reliability

Sensitive information must never be exposed in logs.

**Note**: Sentry is configured in `.env.example` but not yet integrated in code.

---

# Analytics

## PostHog

PostHog may be used for product analytics.

Analytics implementation should respect:

- privacy
- user expectations
- data minimization

---

# Deployment

The deployment strategy should prioritize:

- reliability
- performance
- simple operations

Vercel is the recommended platform for Next.js + Payload CMS.

Deployment decisions should be documented as the project evolves.

---

# Environment Configuration

Environment variables should:

- contain secrets only when necessary
- never be committed
- be documented through `.env.example`

Required configuration should be clear for local development.

### .env.example Contents

```
# Database
DATABASE_URL=postgresql://localhost:5432/move-over

# Payload
PAYLOAD_SECRET=your-secret-key-here-change-in-production
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Cloudflare R2
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=
R2_PUBLIC_URL=

# Resend (Email)
RESEND_API_KEY=re_...

# Sentry
SENTRY_DSN=
SENTRY_ENABLED=false

# Next.js
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

# Development Workflow

Preferred workflow:

1. Understand existing architecture
2. Implement changes following project patterns
3. Validate locally
4. Run checks (`pnpm lint`, `pnpm build`)
5. Update documentation
6. Update Memory Bank when necessary

### Available Scripts

- `pnpm dev` — Start development server
- `pnpm build` — Build for production
- `pnpm start` — Start production server
- `pnpm lint` — Run ESLint
- `pnpm lint:fix` — Run ESLint with auto-fix
- `pnpm generate:types` — Regenerate Payload types
- `pnpm prepare` — Install Husky (runs automatically on install)

### Linting and Formatting

- ESLint with `eslint-config-next` (core-web-vitals and typescript)
- Prettier for formatting
- lint-staged configured for pre-commit hooks:
  - TypeScript/JavaScript files: ESLint + Prettier
  - JSON/MD/CSS/SCSS/HTML/YAML files: Prettier

---

# Current Technical Decisions

Major technical decisions should be recorded here when finalized.

Examples:

- deployment platform
- storage strategy
- authentication approach
- database changes
- major dependencies

### Recorded Decisions

- **Framework**: Next.js 16.2.12 + Payload CMS 3.86.0
- **Database**: PostgreSQL via @payloadcms/db-postgres
- **Styling**: Tailwind CSS v4 + shadcn/ui (base-lyra style)
- **Icons**: hugeicons (primary), phosphor-icons (alternative)
- **Primitives**: @base-ui/react for Button
- **Package Manager**: pnpm
- **Fonts**: Geist Sans, Geist Mono, JetBrains Mono
- **Color System**: OKLCH with semantic tokens and dark mode
- **Auth**: Payload built-in auth with email/password (implemented) — `getCurrentUser()` server session resolver, `@payloadcms/next/auth` login/logout helpers
- **Forms**: React Hook Form + `@hookform/resolvers` + Zod v4, `useActionState` server actions (implemented)
- **Admin access**: Payload `/admin` panel restricted to admin/coach roles via `access.admin: isAdminOrCoachAdmin` (implemented)
- **server-only**: resolves via Next.js compiled dependency — no explicit install required
- **Payments & access**: Stripe (`stripe` ^22.4.0) — SDK singleton (`lib/stripe/client.ts`), Checkout flow, signed webhook (records `Purchases`), and purchase-to-access checks in `features/billing/`. Member access is server-side only (`getCurrentUser` + completed `Purchases` record). Guided by the `stripe-best-practices` skill.
- **Storage**: Cloudflare R2 (not yet integrated in code)
- **Email**: Resend (not yet integrated in code)
- **Monitoring**: Sentry (not yet integrated in code)
- **Analytics**: PostHog (planned)
