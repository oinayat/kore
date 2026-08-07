# System Patterns: Move Over

**Architecture**: Modern full-stack (Next.js + Payload CMS) with clear boundaries: Frontend → App Logic → Backend Services → CMS/DB/External.

**Frontend Strategy**:

- **Rendering**: Server Components by default (SEO, public pages); Client Components only for interactivity (dashboard, user-specific).
- **Structure**: Route groups (`app/(app)/` public/auth, `app/(payload)/` CMS admin).
- **Data Flow**: User → Component → Action/Service → Backend → DB/External. Avoid business logic in UI.
- **State Management**: TanStack Query for authenticated data (caching, mutations, optimistic updates); avoid duplication.

**CMS (Payload)**:

- **Collections**: Fitness Content (Programmes, Phases, Days, Workouts, Exercises), Commerce (Purchases), Content (Testimonials, FAQs, Pages), System (Users, Media).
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
- **Storage**: `@payloadcms/storage-s3` plugin — same adapter for Supabase (dev/demo) and Cloudflare R2 (client production); provider swap is env-var only, no custom code layer.
- **Planned Integrations**: Resend (email), Sentry (monitoring), PostHog (analytics).

**Media**: Two Payload upload collections — `media` (public: programme covers, testimonial/exercise images) and `private-media` (planned: purchase-gated exercise/workout videos). Both use `@payloadcms/storage-s3`, a single S3-compatible plugin, not a custom abstraction — Supabase and Cloudflare R2 both expose S3-compatible endpoints, so provider swap is env-config only.

- `media`: includes `imageSizes` (thumbnail/card/hero) + webp conversion for responsive delivery.
- Development/Demo: Supabase Storage. Client Production: Cloudflare R2. Same plugin/config shape.

Media access rules:

- `media`: public read (`read: () => true`), served via Payload's default upload URLs.
- `private-media` (planned): Payload-level read restricted (placeholder: `isAdminOrCoach`) until purchase-gated delivery is implemented. Customer access will be served through a dedicated API route issuing short-lived signed URLs after verifying a `Purchases` record — never through Payload's public REST endpoint. Deferred decision, not yet implemented.

**Principles**: Reduce complexity, improve maintainability, support growth, fit existing patterns. Avoid premature abstraction.

**Workflow**: Understand architecture → Implement → Validate locally → Lint/Type-check → Update docs → Update Memory Bank.
