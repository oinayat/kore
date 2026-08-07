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
- **Storage**: Supabase Storage (development/demo media), Cloudflare R2 (client production delivery).
- **Planned Integrations**: Resend (email), Sentry (monitoring), PostHog (analytics).

**Media**: Payload upload collection (`Media`) with `alt` field; storage provider changes should not require changes throughout the application.

- Development/Demo: Supabase Storage is used for local development, testing, and demonstrations.
- Client Production Delivery: Cloudflare R2 is the planned storage provider when delivering the application as a production project.

Media access rules:

- Public media can use public storage access.
- Paid customer media requires private storage access enforced by application permissions and purchase access checks.

**Principles**: Reduce complexity, improve maintainability, support growth, fit existing patterns. Avoid premature abstraction.

**Workflow**: Understand architecture → Implement → Validate locally → Lint/Type-check → Update docs → Update Memory Bank.
