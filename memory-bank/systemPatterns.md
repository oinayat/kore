# System Patterns

## Architecture Overview

The platform follows a modern full-stack application architecture focused on:

- maintainability
- scalability
- clean separation of responsibilities
- premium user experience
- independent content management

The system combines a public marketing experience, content management, digital product delivery, and authenticated customer experiences.

---

# Application Architecture

The application is organized around clear boundaries:

```
Frontend Experience
|
Application Logic
|
Backend Services
|
CMS / Database / External Services
```

Each layer has a clear responsibility.

Business logic should not be tightly coupled to presentation.

---

# Frontend Architecture

The frontend follows a modern React and Next.js architecture.

Core principles:

- Server Components by default
- Client Components only when interaction requires them
- reusable component patterns
- feature-oriented organization
- shared design system

The application avoids unnecessary client-side complexity.

### Route Groups

The application uses Next.js route groups to separate concerns:

- `app/(app)/` — Public-facing and authenticated customer routes
  - `/` — homepage
  - `/login`, `/signup` — authentication pages (redirect authed users to `/dashboard`)
  - `/dashboard` — protected member area (redirects unauthenticated users to `/login`)
  - `/programmes`, `/programmes/[slug]` — public programme listing/detail
  - `/about` — public page from Pages CMS collection
- `app/(payload)/` — Auto-generated Payload CMS admin (do not modify)
- `app/my-route/` — Example custom route (currently commented out)

---

# Rendering Strategy

Different parts of the application use different rendering approaches.

## Public Experience

Examples:

- homepage
- programme pages
- informational pages
- SEO content

Preferred approach:

- Server Components
- server-side data access
- SEO-focused rendering
- optimized performance

## Authenticated Experience

Examples:

- member dashboard
- account area
- purchased programmes
- user-specific features

Preferred approach:

- interactive application patterns
- TanStack Query for server state
- predictable client-side updates

---

# Data Flow Pattern

Data flow should remain predictable:

```
User Interaction
|
UI Component
|
Action / Service Layer
|
Backend Logic
|
Database / External Service
```

Avoid placing business rules directly inside UI components.

---

# Data Management Strategy

## Public Data

Public content primarily uses server-side access.

Examples:

- marketing content
- programme information
- public pages

The goal:

- strong SEO
- fast initial load
- simple architecture

## Application Data

Authenticated application data uses TanStack Query where appropriate.

Examples:

- customer account data
- purchased programmes
- progress information
- interactive dashboard data

Benefits:

- caching
- mutations
- invalidation
- optimistic updates
- background synchronization

Do not duplicate server state unnecessarily.

---

# CMS Architecture

Payload acts as the content management and backend platform.

Responsibilities include:

- content management
- administrative workflows
- authentication capabilities
- structured content
- backend operations

CMS structures represent business concepts rather than technical database structures.

### Collection Groups

Collections are organized into admin groups for clarity:

- **Fitness Content**: Programmes, Programme Phases, Programme Days, Workouts, Exercises
- **Commerce**: Purchases
- **Content**: Testimonials, FAQs, Pages
- **System**: Users, Media

### Draft/Publish Workflow

Programmes and Pages use `versions.drafts: true` for content staging.

The `publicRead` access function filters content by `_status: "published"` for non-admin/coach users.

---

# Business Logic Pattern

Business logic is isolated from:

- UI components
- CMS configuration
- database implementation details

Important workflows have clear locations.

Examples:

- purchases
- access control
- customer workflows
- content permissions

### Access Control Functions

Access control is centralized in `cms/access/index.ts`:

- `isAdminOrCoach` — collection-level access for admin and coach roles
- `isAdmin` — collection-level access for admin role only
- `isSelf` — row-level access scoping customers to their own data
- `isAdminOrCoachField` — field-level access for admin and coach roles
- `publicRead` — public read access for published content

---

# Component Architecture

The UI follows a layered component approach.

```
ui/
  reusable primitives

components/
  shared product components

features/
  feature-specific components
```

Shared components should be created when reuse is meaningful.

Avoid premature abstraction.

### Current Components

- `components/ui/button.tsx` — Button primitive using @base-ui/react, with cva variants
- `components/ui/field.tsx` — Field wrapper with `Field`, `FieldLabel`, `FieldError` (form field layout + error display)
- `components/ui/input.tsx` — Input primitive
- `components/ui/label.tsx` — Label primitive
- `components/ui/separator.tsx` — Separator primitive
- `components/auth/login-form.tsx` — Login form (client): React Hook Form + zodResolver + `useActionState(loginAction)`
- `components/auth/signup-form.tsx` — Signup form (client): React Hook Form + zodResolver + `useActionState(signupAction)`

### Utilities

- `lib/utils.ts` — `cn()` function combining clsx and tailwind-merge

### Form Pattern

Forms combine React Hook Form (client validation via `zodResolver`) with Next.js server actions via `useActionState`. A shared Zod schema (`lib/auth/schemas.ts`) is used on both client (RHF resolver) and server (server action `safeParse`). Server actions return an `ActionState` shape (`errors` fieldErrors + `message`) that resets per submission. Loaders use `noValidate={true}` and render `role="alert"` server messages, `aria-invalid`, and pending/disabled button states.

---

# Design System Pattern

The application uses:

- shadcn/ui (base-lyra style) as component foundations
- Tailwind CSS v4 for styling
- custom theme tokens (OKLCH color system, dark mode)
- hugeicons icon library
- @base-ui/react for accessible primitives
- reusable UI patterns

The goal is a unique premium product experience rather than default component styling.

### Color System

Colors use OKLCH color space with semantic tokens:

- `--primary`, `--primary-foreground`
- `--secondary`, `--secondary-foreground`
- `--muted`, `--muted-foreground`
- `--accent`, `--accent-foreground`
- `--background`, `--foreground`
- `--card`, `--card-foreground`
- `--border`, `--input`, `--ring`
- `--destructive`
- `--chart-1` through `--chart-5`
- Sidebar tokens

### Typography

Fonts: Geist Sans (sans), Geist Mono (mono), JetBrains Mono (code).

### Dark Mode

Dark mode implemented via `.dark` class with inverted color tokens.

---

# Authentication and Permissions

Authentication and authorization are treated as backend responsibilities.

Frontend restrictions are only user experience improvements.

Actual permissions must always be enforced server-side.

### User Roles

- **admin** — Full system access, including the Payload `/admin` panel and role assignment
- **coach** — Full content management access, can enter the Payload `/admin` panel
- **customer** — Own data only, scoped by `isSelf` access; blocked from the Payload admin panel

### Auth Collection

Users collection uses Payload's built-in `auth: true` with email/password authentication.

The `role` field has create/update access restricted to admin only.

### Session Architecture

- `lib/auth/session.ts` — `getCurrentUser()` is the server-side source of truth for the current user. It calls `payload.auth({ headers })` (reads the HTTP-only cookie via `next/headers`), is memoized per render with `React.cache`, and returns a typed `CurrentUser` (`id`, `email`, `name`, `role`). Guarded by `server-only`.
- `lib/auth/actions.ts` — server actions call Payload's `login`/`logout` helpers from `@payloadcms/next/auth` and set/clear the session cookie.
- Protected routes (e.g. `/dashboard` layout) call `getCurrentUser()` and `redirect()` unauthenticated users to `/login`.

### Admin Panel Access

The Users collection sets `access.admin: isAdminOrCoachAdmin` (from `cms/access/index.ts`) so only admin and coach roles can enter the Payload `/admin` panel — customers are blocked from the CMS admin UI while still able to use the public member experience.

---

# External Services Pattern

External services should be isolated.

Examples:

- payments (Stripe)
- email (Resend)
- file storage (Cloudflare R2)
- analytics (PostHog)
- monitoring (Sentry)

Integrations should not be scattered throughout the application.

### Planned Integrations

- **Stripe** — SDK singleton + Checkout Sessions + signed webhook (records `Purchases`) implemented in `features/billing/`; purchase-based access control pending. Guided by the `stripe-best-practices` agent skill.
- **Cloudflare R2** — Media storage (configured in .env.example, not yet in payload.config.ts)
- **Resend** — Transactional emails
- **Sentry** — Error monitoring (configured in .env.example, not yet in code)
- **PostHog** — Product analytics (planned)

---

# Payments (Stripe) Pattern

Payments are isolated behind a dedicated integration layer in `lib/stripe/`.

`lib/stripe/client.ts` exports a single shared `stripe` instance:

- Guarded by `server-only` (never imported from client code).
- Fails fast (throws) if `STRIPE_SECRET_KEY` is missing.
- Pins the Stripe API version (`2026-07-29.dahlia`) with `typescript: true` to avoid silent breaking changes.

Rule: **never trust client-side payment confirmation** — access is granted only from verified server-side events. Member access (`features/billing/access.ts`) is derived server-side from completed `Purchases` records, scoped to the authenticated user via `getCurrentUser()`. Follow the `stripe-best-practices` skill (restricted API keys, webhook signature verification, idempotency).

---

# Media Architecture

Media handling supports:

- workout videos
- images
- content resources

Media workflows consider:

- storage (Cloudflare R2 planned)
- permissions (public read)
- performance
- organization

The `Media` collection is a standard Payload upload collection with an `alt` field.

---

# Architectural Decision Principles

When introducing new patterns:

Consider:

- Does this reduce complexity?
- Does this improve maintainability?
- Does this support future growth?
- Does this fit existing patterns?

Avoid adding complexity without a clear requirement.

---

# Development Workflow

1. Understand existing architecture
2. Implement changes following project patterns
3. Validate locally
4. Run checks (lint, type-check)
5. Update documentation
6. Update Memory Bank when necessary
