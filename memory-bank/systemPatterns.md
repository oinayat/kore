# System Patterns

## Architecture

- Next.js App Router with Server Components by default.
- Client Components only when browser interactivity or client state is required.
- Business logic belongs in Server Actions, API routes, or domain/service layers.
- Keep UI, shared components, and domain features separated.

## Data

- Payload CMS is the application data layer.
- Programme content is self-contained: Programme → phases → days → workout.
- All monetary values (`Programmes.price`, `Purchases.amount`) are stored in **minor units (US cents)** — the same unit Stripe charges in, so `unit_amount`/`amount_total` pass through unconverted; format only at the display edge via `lib/currency.ts`.
- Access control is enforced server-side through centralized access rules.
- Never trust client-side authorization or entitlement state.

## CMS

- Reusable page content uses blocks rendered through CmsPage.
- Globals are used for site-wide configuration/navigation.
- Public content collections use the shared `publicRead` access helper (in `cms/access/`): the public sees only docs with `_status: "published"`, staff see everything. Reuse this helper rather than reimplementing per-collection.
- Avoid creating separate collections when content belongs naturally inside its parent document.

## Authentication

- Roles are admin, coach, and customer.
- admin has full access; coach manages content; customer accesses permitted own data.
- Signup always creates customers.
- Purchase access comes from verified purchase records.
- Entitlement is centralized in `features/billing/access.ts`: open programmes (`price <= 0`) are available to any authenticated member without a purchase (`hasProgrammeEntitlement`); paid programmes require a completed `Purchases` record (`hasProgrammeAccess`).

## State & Forms

- TanStack Query manages client-side server state.
- Avoid duplicating server state in local state.
- React Hook Form + Zod for forms.
- Server Actions for mutations where appropriate.

## Media & Video

- Public media uses the media collection and S3-compatible storage.
- Private workout video is Mux-only.
- Kore owns authentication/entitlement; Mux owns video delivery.
- Video playback always requires a server-generated signed Mux token.
- Mux webhooks are the source of truth for video processing state.
- Webhook handlers must be idempotent.

## Progress Tracking

- The `programme-progress` collection stores one record per customer + programme: an ordered jsonb array of completed workout day IDs.
- "Current" is never stored — it derives from the first incomplete workout in programme sequence, so content reordering cannot desync state.
- Access uses `isSelf`: customers read/update only their own record; staff see all; `create` is staff-only.
- Customer writes go exclusively through the `completeWorkoutAction` Server Action, which re-verifies authentication and purchase entitlement server-side before mutating.
- Completed IDs are normalized against the live programme structure before use — stale IDs from removed workouts cannot inflate progress.

## Components

- `ui/` → reusable primitives.
- `components/` → shared application components.
- `features/` → domain-specific functionality.
- Follow existing patterns before introducing new abstractions.

## Presentation Layer Pattern

- Marketing sections stay manageable through dedicated presentation mapper modules (e.g. `features/programmes/lib/programme-presentation.ts`) that convert CMS docs into display-only card/detail shapes.
- Where CMS content lacks fields needed purely for presentation (e.g. marketing category/level/tags), enrichment lives in the presentation layer keyed by document slug — kept separate from CMS/content fields and clearly marked as a presentation-layer concern to be replaced once richer CMS fields exist.
- Client-interactive variants of markup (e.g. `ProgrammeGridClient`) separate client-only state (filter selection) from the Server-Rendered block it composes.

## Homepage Marketing Sections

- Built as CmsPage blocks consumed via `render-blocks.tsx`; content stays admin-managed while presentation logic lives in `features/`.
- Reusable primitives support the sections without custom styling:
  - `Stat` (client) — IntersectionObserver-triggered count-up, honours `prefers-reduced-motion`.
  - `Rating` (client) — SVG star rating, supports partial fill via gradient, display value, and editable mode.
  - `Avatar`/`AvatarGroup`/`AvatarImage`/`AvatarFallback` — avatar cluster with graceful fallback.
  - `Trust` — shared avatar group + rating row used in the hero.
  - `ArrowButtonLink` — arrow link primitive.
- Heading accent words are driven by an optional `accentWord` block field (rendered in `text-primary`) instead of a shared word-split component.
- These primitives are colour-token driven (semantic tokens, no hardcoded colors).

## Brand & Theming

- Theming variables in `app/(app)/styles/base.css` support **both** next-themes and Payload theme selectors.
- Brand marks derive their tone from `--color-foreground` so wordmark/symbol stay adaptive across light/dark without per-context overrides.
- `ImageResponse`-based static icon assets cannot resolve DOM/CSS custom properties and remain static/theme-agnostic.

## Forms & Validation

- Login/signup forms run Zod validation **client-side** (React Hook Form submit handler) before invoking the Server Action; server-side validation and form-level errors remain intact.
- Server Actions are configured with allowed origins and a body size limit in `next.config.ts`.

## Demo Mode

- Demo mode (`DEMO_MODE`) is a dedicated read-only deployment, enforced in four independent layers: (1) the `demoMode` Payload plugin — `beforeOperation` hooks **throw** on create/update/delete (collections + globals), covering the Admin Panel, REST, GraphQL and the Local API (which bypasses access control); `access: deny` provides the read-only admin UX; `lockDocuments: false` removes edit-lock writes; the `users` collection keeps only `update` (session writes for login/refresh). (2) Every mutating Server Action routes its write core through the `mutation()` wrapper in `lib/demo/action.ts` — demo returns a friendly structured "not saved" result instead of running Stripe/Resend/Mux for real; `lib/demo/mutation-convention.test.ts` enforces the convention in CI. (3) Mutating route handlers guard on `DEMO_MODE` from `lib/demo/flag.ts` (`server-only`). (4) The demo deployment's runtime DB role is read-only in Postgres; migrations use a separate privileged `DATABASE_URL_MIGRATE`.
- `DEMO_MODE` (server-only enforcement, `lib/demo/flag.ts`) and `NEXT_PUBLIC_DEMO_MODE` (cosmetic banners/UI only) are deliberately separate flags — never enforce on the public one.
- There is no `proxy.ts` write guard: per the Next.js 16 docs the proxy is an optimistic edge check, not an authorization layer. `scripts/seed.ts` forces `DEMO_MODE=false` and dynamically imports the Payload config so seeding (which legitimately writes the throwaway demo DB) still works.
- The Local API bypass is real on Payload 3.86.0 (access control is skipped by default in the Local API) — which is exactly why the demoMode plugin enforces via `beforeOperation` hooks (hooks run regardless of `overrideAccess`), not access control alone.
- `DEMO_MODE` is a server-side env var (rebuild-free, read at runtime); `NEXT_PUBLIC_DEMO_MODE` is inlined into client bundles at build time — changing it requires a rebuild.
- Demo banners self-gate on `NEXT_PUBLIC_DEMO_MODE`; the admin banner is registered statically because the admin import map is generated from the resolved config.

## Rules

- Keep responsibilities separated.
- Prefer simple, existing patterns over new abstractions.
- Enforce security server-side.
- Keep external-service details behind their integration/domain boundaries.
- Do not modify generated files manually.
