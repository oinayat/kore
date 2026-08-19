# System Patterns: Kore

## Architecture Overview

**Stack**: Next.js (App Router) + Payload CMS (PostgreSQL) + Stripe + Mux Video.

**Layered Boundaries**:

- **Frontend**: Next.js Server Components (default) + Client Components (interactivity).
- **App Logic**: Server Actions, API routes, service layers.
- **Backend**: Payload CMS (data layer), Stripe (billing), Mux (video).
- **Storage**: S3-compatible (Supabase dev/demo, Cloudflare R2 production).

## Core Patterns

### Rendering & Data Flow

- **Server Components**: Default for SEO, public pages, and data fetching.
- **Client Components**: Only for interactivity (dashboard, user-specific state).
- **Data Flow**: Component → Server Action/Service Layer → Payload/External → DB.
- **State Management**: TanStack Query for authenticated data (caching, mutations); avoid duplication.

### CMS Architecture

- **Collections**: Programmes, Phases, Days, Workouts, Exercises, Purchases, Testimonials, FAQs, Pages, NutritionGuides, Enquiries, Users, Media, PrivateMedia.
- **Globals**: SiteSettings (identity), Header (nav), Footer (nav + copyright).
- **Workflow**: Draft/Publish status filter for public content (`_status: "published"`).
- **Access Control**: Centralized in `cms/access/` (`isAdminOrCoach`, `isSelf`, `publicRead`).

### Page Builder Pattern

- **Blocks**: Reusable content blocks (Hero, RichText, ImageWithText, ProgrammeGrid, NutritionGuideGrid, TestimonialGrid, FaqAccordion, CTABanner, ContactForm).
- **Rendering**: Single `CmsPage` component fetches and renders blocks; no fixed page templates.
- **Routing**: Single-canonical root (`/` → home page); internal links use `pageHref` utility.
- **Site Chrome**: Header/Footer as Globals (not collections); nav supports internal/external links.

### Authentication & Permissions

- **Roles**: `admin` (full), `coach` (content/admin), `customer` (own data only).
- **Session**: Server-side `getCurrentUser()` (React.cache, HTTP-only cookies).
- **Enforcement**: Server-side only; client-side state never trusted.
- **Purchase Access**: Runtime purchases created via Stripe webhook; seed-only exception for direct insertion.

### External Service Patterns

- **Stripe**: Singleton pattern; Checkout + Webhook (`checkout.session.completed` → `Purchases`); server-side verified access only.
- **Storage**: S3-compatible plugin (`@payloadcms/storage-s3`); provider swap via env vars (Supabase → R2).
  - `media`: Public collection (programme covers, exercise images).
  - `private-media`: Purchase-gated (admin/coach read; customer delivery via Mux).
- **Email**: Resend adapter configured; DNS verified; admin password-reset flow working. Custom application flows (purchase emails) not yet implemented.
- **Video**: Mux Video (transcoding, HLS/ABR, CDN); app owns auth/entitlement, Mux owns delivery. No DRM/watermarking initially.
- **Monitoring**: Sentry (planned, not integrated yet).
- **Analytics**: PostHog (planned, not integrated yet).

### Video Entitlement Pattern

- **Content protection (Mux)**: Signed playback policy + short-lived token scoped to a single asset. This is the full piracy-protection strategy (Udemy-equivalent); no DRM/watermarking planned.
- **Route guard (app)**: Auth check → purchase/entitlement lookup → only then request a signed playback token. Same role as a traditional `protect` middleware, applied manually since the playback route sits outside Payload's collection access control.

### Component Architecture

- **Layers**: `ui/` (primitives) → `components/` (shared) → `features/` (domain-specific).
- **Forms**: React Hook Form + Zod (client/server); Server Actions via `useActionState`.
- **Design System**: shadcn/ui (base UI), Tailwind v4, Geist/JetBrains fonts, dark mode support.
- **Icons**: Mixed stack (`@phosphor-icons/react` + `@hugeicons/react`).
- **Brand System**: Single source of truth (`components/brand/marks.tsx`); tokens, glyphs, wordmarks, icons.

### Media Strategy

- **Public Media**: Programme covers, testimonials, exercise images; served via Payload/S3.
- **Private Media**: Purchase-gated workout videos; delivery via Mux (not S3 signed URLs).
- **Upload Pipeline**: Admin/coach upload → Mux asset → playback ID → entitlement-gated signed URL.

### Testing Strategy

- **Tooling**: Vitest (node env); aliased modules.
- **Focus**: Business-critical logic (auth, billing, payment handling).
- **Mocks**: External dependencies (`stripe`, `getPayload`) hoisted and mocked.
- **Placement**: Co-located `*.test.ts` files; behavior-focused assertions.

## Critical Constraints

- Do not modify `app/(payload)/` except for explicit layout fixes.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Never trust client-side authentication state.
- Signup must force `role: "customer"`.
- Public `media` and private `private-media` remain separate collections.
- All email flows must use the configured Resend adapter.
- Video delivery uses Mux (not S3/R2 signed URLs).
- Mux signing key never exposed client-side.

## Development Workflow

1. Understand architecture → 2. Implement → 3. Validate locally → 4. Lint/Type-check → 5. Update docs → 6. Update Memory Bank.

- **CI**: GitHub Actions runs lint, type-check, build, and migrations against ephemeral Postgres.

## Principles

- Reduce complexity, improve maintainability, support growth.
- Avoid premature abstraction; fit existing patterns.

## Mux Video Implementation Pattern

### Strict Isolation Layers

```
lib/mux/          ← External service plumbing/config only (Mux client)
  client.ts       ← Mux singleton
  upload.ts       ← createDirectUpload (server helper)
  playback.ts     ← signPlaybackToken (signed JWT)
  webhook.ts      ← verifyWebhookEvent (signature unwrapping)

features/video/   ← Domain/business logic using lib/mux/ only
  lib/types.ts    ← VideoStatus + WorkoutVideo + passthrough types
  lib/state.ts    ← Pure idempotent status state machine (nextVideoStatus)
  lib/repository.ts ← Find/update workout.video inside a Programme document
  lib/upload.ts   ← createVideoUpload (server, Point 9/10, uses lib/mux/upload)
  lib/webhook.ts  ← handleWebhookEvent (source of truth, Point 11, uses lib/mux/webhook)
  lib/playback.ts ← resolvePlayback (entitlement → token, Point 13)
  components/workout-video.tsx ← <WorkoutVideo video={...}> (Point 13, client)

cms/admin/components/video-field.tsx   ← Coach-facing Payload field (Point 8)
  - useField, derives dayId from path, real UX for upload/processing/ready/replace

### Data Model (single source of truth)

`Programme → phases[] → days[] → workout → video { uploadId, assetId, playbackId, status }`

- Mux identifiers (`uploadId`, `assetId`, `playbackId`) are internal details.
- Application reasoning uses only the `video` group + `status`.
- The `workout.video` group is the coach-facing source of truth (never Mux IDs).

### Webhook is Source of Truth (Point 11)

1. POST `/app/api/mux/webhook` verifies signature via `mux.webhooks.verifySignature` over raw body.
2. Parses event → extracts `data.passthrough = { programmeId, dayId }`.
3. Loads programme, finds the day's workout.
4. Applies pure idempotent transition: `nextVideoStatus(current, eventType)` (never downgrades status).
5. Persists result back to `workout.video` (asset ready → stores playbackId).
6. The webhook—not the browser—decides when the video is ready.

### Idempotent State Machine (Point 14)

```

none → uploading → processing → ready
↘ ↘
errored errored

```

- Only forward transitions allowed → no race conditions from duplicate/out-of-order webhooks.
- A late `processing` event cannot override an already-`ready` video.

### Upload Flow (Points 9 & 10)

1. Coach clicks "Upload workout video" in Payload admin.
2. Server (`POST /api/mux/upload`) reads `isPreview` from the workout (cannot be spoofed), then:
   - Creates Mux Direct Upload with `new_asset_settings.passthrough = { programmeId, dayId }`
   - Persists `workout.video = { uploadId, status: "uploading" }`
3. Browser receives `{ url, uploadId }` and uploads directly to Mux via `<MuxUploader>`.

### Entitlement-Gated Playback (Points 12 & 13)

`GET /app/api/mux/playback?programmeId=&dayId=`:
- Public preview (`workout.isPreview === true`) → playback id, no token.
- Purchased video → authenticated user with a completed `Purchases` record → short-lived signed token.
- Admin/coach → may preview any video they own (content owners bypass purchase check).
- Kore decides entitlement; Mux only delivers. Client never supplies a token.
```
