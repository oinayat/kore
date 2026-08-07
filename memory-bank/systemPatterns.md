# System Patterns: Move Over

**Architecture**: Modern full-stack (Next.js + Payload CMS) with clear boundaries: Frontend → App Logic → Backend Services → CMS/DB/External.

**Frontend Strategy**:

- **Rendering**: Server Components by default (SEO, public pages); Client Components only for interactivity (dashboard, user-specific).
- **Structure**: Route groups (`app/(app)/` public/auth, `app/(payload)/` CMS admin).
- **Data Flow**: User → Component → Action/Service → Backend → DB/External. Avoid business logic in UI.
- **State Management**: TanStack Query for authenticated data (caching, mutations, optimistic updates); avoid duplication.

**CMS (Payload)**:

- **Collections**: Fitness Content (Programmes, Phases, Days, Workouts, Exercises), Commerce (Purchases), Content (Testimonials, FAQs, Pages), System (Users, Media, PrivateMedia).
- **Workflow**: Draft/Publish for Programmes/Pages (`_status: "published"` filter for public).
- **Access Control**: Centralized in `cms/access/index.ts` (`isAdminOrCoach`, `isSelf`, `publicRead`, `isAdminOrCoachField`).

**Component Architecture**:

- **Layers**: `ui/` (primitives), `components/` (shared), `features/` (specific).
- **Forms**: React Hook Form + Zod v4 (client) + Server Actions (server) via `useActionState`. Shared schemas.
- **Design System**: shadcn/ui (base-lyra), Tailwind v4, OKLCH colors, Geist/JetBrains fonts, hugeicons, dark mode.

**Auth & Permissions**:

- **Roles**: `admin` (full), `coach` (content/admin panel), `customer` (own data, no admin).
- **Session**: `getCurrentUser()` (server-side, `React.cache`, HTTP-only cookies) is source of truth.
- **Enforcement**: Server-side only. `access.admin` blocks customers from `/admin`.

**External Services**:

- **Pattern**: Isolated layers (e.g., `features/billing/`, `lib/stripe/`).
- **Stripe**: Singleton (`lib/stripe/client.ts`, pinned API v2026-07-29), Checkout + Webhook (`checkout.session.completed` → `Purchases`). Access granted via server-side verified `Purchases` records only.
- **Storage**: `@payloadcms/storage-s3` plugin — same adapter for Supabase (dev/demo) and Cloudflare R2 (client production); provider swap is env-var only, no custom code layer. Two configs: public `media` (S3__) + private `private-media` (PRIVATE_S3__).
- **Planned Integrations**: Resend (email), Sentry (monitoring), PostHog (analytics).

**Media**: Two Payload upload collections, both via the single S3-compatible `@payloadcms/storage-s3` plugin (not a custom abstraction — Supabase Storage and Cloudflare R2 both expose S3-compatible endpoints, so provider swap is env-config only):

- `media` (public: programme covers, testimonial/exercise images) — `imageSizes` (thumbnail/card/hero) + webp for responsive delivery; public read, served via Payload upload URLs + S3.
- `private-media` (purchase-gated exercise/workout videos) — Payload read restricted to admin/coach (`isAdminOrCoach`); customer delivery planned via a dedicated API route issuing short-lived signed URLs after verifying a `Purchases` record — never through Payload's public REST endpoint. Deferred until video-playback feature.

- Development/Demo: Supabase Storage. Client Production: Cloudflare R2. Same plugin/config shape.

**Testing**:

- **Tooling**: Vitest (node env); `vitest.config.ts` maps `@`/`@payload-config` aliases and no-ops `server-only` so server-bound modules are testable.
- **Focus**: business-critical logic — auth validation (Zod schemas), billing/access rules, payment handling (Checkout payload, webhook verification + idempotent recording).
- **Mocks**: external modules (`@/lib/stripe/client`, Payload `getPayload`) via `vi.mock`, with granular mock access through `vi.hoisted`.
- **Placement**: colocated `*.test.ts` beside modules, asserting query shapes and request payloads (behavior, not internals).

**Principles**: Reduce complexity, improve maintainability, support growth, fit existing patterns. Avoid premature abstraction.

**Workflow**: Understand architecture → Implement → Validate locally → Lint/Type-check → Update docs → Update Memory Bank. CI (GitHub Actions) runs lint, type-check, and build with migrations against an ephemeral Postgres service.
