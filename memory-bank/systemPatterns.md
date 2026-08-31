# System Patterns

## Architecture

- Next.js App Router with Server Components by default.
- Client Components only when browser interactivity or client state is required.
- Business logic belongs in Server Actions, API routes, or domain/service layers.
- Keep UI, shared components, and domain features separated.

## Data

- Payload CMS is the application data layer.
- Programme content is self-contained: Programme → phases → days → workout.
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

## Components

- `ui/` → reusable primitives.
- `components/` → shared application components.
- `features/` → domain-specific functionality.
- Follow existing patterns before introducing new abstractions.

## Rules

- Keep responsibilities separated.
- Prefer simple, existing patterns over new abstractions.
- Enforce security server-side.
- Keep external-service details behind their integration/domain boundaries.
- Do not modify generated files manually.
