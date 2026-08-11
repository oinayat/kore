# System Patterns: Kore

**Architecture**: Modern full-stack (Next.js + Payload CMS) with clear boundaries: Frontend → App Logic → Backend Services → CMS/DB/External.

**Frontend Strategy**:

- **Rendering**: Server Components by default (SEO, public pages); Client Components only for interactivity (dashboard, user-specific).
- **Structure**: Route groups (`app/(app)/` public/auth, `app/(payload)/` CMS admin).
- **Data Flow**: User → Component → Action/Service → Backend → DB/External. Avoid business logic in UI.
- **State Management**: TanStack Query for authenticated data (caching, mutations, optimistic updates); avoid duplication.

**CMS (Payload)**:

- **Collections**: Fitness Content (Programmes, Phases, Days, Workouts, Exercises), Commerce (Purchases), Content (Testimonials, FAQs, Pages, NutritionGuides), Engagement (Enquiries), System (Users, Media, PrivateMedia).
- **Globals**: `SiteSettings` (identity/contact/social), `Header` (primary nav), `Footer` (footer nav + copyright) — singleton site-chrome config, distinct from repeatable collections.
- **Workflow**: Draft/Publish for Programmes/Pages (`_status: "published"` filter for public).
- **Access Control**: Centralized in `cms/access/index.ts` (`isAdminOrCoach`, `isSelf`, `publicRead`, `isAdminOrCoachField`).

**Content Management Architecture (Phase 5 — implemented)**:

- **Page Builder**: `Pages.layout` becomes a Payload Blocks field, not fixed fields — coach composes pages from reusable blocks without developer involvement. Block set: `Hero`, `RichText`, `ImageWithText`, `ProgrammeGrid`, `NutritionGuideGrid`, `TestimonialGrid`, `FaqAccordion`, `CTABanner`, `ContactForm`. Grid/accordion blocks pull live data from existing collections (Programmes, NutritionGuides, Testimonials, Faqs) rather than duplicating content.
- **Rendering chain**: All site pages flow through one shared `CmsPage` Server Component (`features/pages/components/cms-page.tsx`) which fetches the published `Pages` doc by slug and renders its blocks — the single "payload → page → render" path. The site root `/` renders the CMS "home" page (slug `home`); the `[slug]` catch-all serves every other published page and redirects `/home` → `/`. Internal links resolve via `pageHref` (`features/pages/lib/pages.ts`), which maps the `home` slug to `/`.
- **Site Chrome**: `Header`/`Footer` are Globals, not collections — nav items support internal page reference or external URL; `SiteSettings` carries identity, contact info, and social links used across the site. The frontend `app/(app)/layout.tsx` renders CMS-driven `SiteHeader`/`SiteFooter` Server Components that read these Globals via `features/pages/lib/globals.ts` (`getHeader`/`getFooter`, depth 1 so internal page slugs populate).
- **Enquiries**: `Enquiries` collection — public create (no auth required), admin/coach-only read/update. Backing collection for the `ContactForm` block and the job-spec's booking/enquiry requirement. This is the system's implementation of "no live chat" — submissions become an admin-reviewed inbox, followed up via email.
- **Nutrition Guides**: `NutritionGuides` collection, modeled as public marketing/bonus content (not separately sold) — deliberate simplification to avoid inventing new purchase-gating rules for a job-spec item marked "if required."
- **Admin Customization Decision**: customize Payload's built-in admin panel (branding, field grouping/descriptions) rather than build a separate coach-facing app. Avoids duplicating Payload's existing form/validation/relationship UI; the self-explanatory admin panel is treated as the software counterpart to the job spec's "training and support" requirement. Branding implemented via a custom `Logo` (`cms/admin/components/Logo.tsx`) + `— Kore Admin` title suffix; field descriptions/grouping added across content collections; app theme isolated so Payload admin doesn't inherit app dark-mode CSS. A custom admin dashboard welcome view was considered and declined (default list view is sufficient for a single coach).
- **Seed/Demo Data**: `scripts/seed.ts`, run via `pnpm seed` (tsx), uses Payload's Local API to populate Globals, a demo coach + demo customer, full programme hierarchies, nutrition guides, testimonials, FAQs, built `Pages`, sample `Enquiries`, and one directly-inserted `Purchases` record. Data lives in plain typed arrays under `scripts/seed/data/` and is created in dependency order (exercises → workouts → days → phases → programmes). The direct `Purchases` insert is a deliberate, explicitly-flagged exception to the "Purchases created only via webhook" runtime invariant — seed-only, guarded against running in production (`NODE_ENV=production` throws), never a pattern for app code.

**Component Architecture**:

- **Layers**: `ui/` (primitives), `components/` (shared), `features/` (specific).
- **Forms**: React Hook Form + Zod v4 (client) + Server Actions (server) via `useActionState`. Shared schemas.
- **Design System**: shadcn/ui (base-lyra), Tailwind v4, OKLCH colors, Geist/JetBrains fonts, hugeicons, dark mode.
- **Brand System**: single source of truth in `components/brand/marks.tsx` — `KORE_BRAND` tokens, `KORE_STEM`/`KORE_CHEVRON` geometry, shared `KoreGlyphShapes`, plus `KoreSymbol` / `KoreSymbolOutline` / `KoreWordmark` / `KoreLockup` / `KoreAppIcon` / `KoreFavicon`. `components/brand/icon-svg.ts` (`createKoreIconSvg`) generates the data-URI used by `app/icon.tsx` (64px favicon) and `app/apple-icon.tsx` (180px). Consumers: `SiteHeader` (wordmark) and Payload admin (`Logo`/`Icon` components, `— Kore Admin` title suffix, admin favicon via `/icon`).

**Auth & Permissions**:

- **Roles**: `admin` (full), `coach` (content/admin panel), `customer` (own data, no admin).
- **Session**: `getCurrentUser()` (server-side, `React.cache`, HTTP-only cookies) is source of truth.
- **Enforcement**: Server-side only. `access.admin` blocks customers from `/admin`.

**External Services**:

- **Pattern**: Isolated layers (e.g., `features/billing/`, `lib/stripe/`).
- **Stripe**: Singleton (`lib/stripe/client.ts`, pinned API v2026-07-29), Checkout + Webhook (`checkout.session.completed` → `Purchases`). Access granted via server-side verified `Purchases` records only.
- **Storage**: `@payloadcms/storage-s3` plugin — same adapter for Supabase (dev/demo) and Cloudflare R2 (client production); provider swap is env-var only, no custom code layer. Two configs: public `media` (S3__) + private `private-media` (PRIVATE_S3__).
- **Email**: `@payloadcms/email-resend` — `resendAdapter` configured in `payload.config.ts` (from name "Kore"; from address/API key from env). **Verified & working**: `kore.work.gd` DNS verification is complete and real delivery was confirmed via the Payload admin password-reset flow (Payload → Resend → real inbox). No application email flows exist yet (no `sendEmail` calls; purchases send no custom purchase/confirmation emails).
- **Planned Integrations**: Sentry (monitoring), PostHog (analytics) — not yet integrated (only env placeholders exist for Sentry).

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
