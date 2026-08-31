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

- **Collections**: Users, Media, Programmes (contains phases → days → workouts inline), Exercises, Purchases, Testimonials, FAQs, Pages, NutritionGuides, Enquiries. (No separate Phase/Day/Workout/PrivateMedia collections — the programme is a single self-contained document.)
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
  - `media`: Public collection only (programme covers, exercise images). Private media collection was removed — purchase-gated video is delivered entirely by Mux.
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
- **Design System**: shadcn/ui (`base-maia` style, Base UI primitives, custom components in `components/ui/`), Tailwind v4, semantic CSS tokens in `app/(app)/styles/base.css`, Geist/JetBrains fonts, dark mode. The same tokens + Tailwind are scoped into the **Payload admin** via `.twp`/`.no-twp` classes in `app/(payload)/custom.scss`, so admin components (e.g. the VideoField) use the suite's `Button`/`Card`.
- **Icons**: Mixed stack (`@phosphor-icons/react` + `@hugeicons/react`).
- **Brand System**: Single source of truth (`components/brand/marks.tsx`); tokens, glyphs, wordmarks, icons.

### Media Strategy

- **Public Media**: Programme covers, testimonials, exercise images; served via Payload/S3 (`media` collection only — no `private-media`).
- **Private Video**: Purchase-gated workout videos; delivered exclusively via Mux (signed playback), never S3/R2 signed URLs.
- **Upload Pipeline**: Admin/coach upload → Mux Direct Upload → webhook (source of truth) → playback ID → entitlement-gated signed token.

### Testing Strategy

- **Tooling**: Vitest (node env); aliased modules.
- **Focus**: Business-critical logic (auth, billing, payment handling).
- **Mocks**: External dependencies (`stripe`, `getPayload`) hoisted and mocked.
- **Placement**: Co-located `*.test.ts` files; behavior-focused assertions.

## Critical Constraints

- Do not modify `app/(payload)/` except for admin theme/styling isolation.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Run `pnpm migrate:create` when the schema changes and commit the generated migration (CI applies them against fresh Postgres).
- Never trust client-side authentication state.
- Signup must force `role: "customer"`.
- Public `media` is the only stored collection — video is Mux-only (no `private-media`, no S3 signed URLs for video).
- All email flows must use the configured Resend adapter.
- Mux signing key never exposed client-side.
- Don't hand-edit generated files (`payload-types.ts`, `migrations/**`, `app/(payload)/admin/importMap.js`) — they're excluded from lint/Prettier.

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
  asset.ts        ← deleteAsset / deleteUpload (404/400-safe teardown helpers)

features/video/   ← Domain/business logic using lib/mux/ only
  lib/types.ts    ← VideoStatus + WorkoutVideo + StoredWorkoutVideo + passthrough
  lib/client.ts   ← fetchPlaybackToken (browser-safe API wrapper)
  lib/repository.ts ← findWorkoutVideo / updateWorkoutVideo inside a Programme doc
  lib/upload.ts   ← createVideoUpload (server, uses lib/mux/upload)
  lib/replace.ts  ← replaceVideoUpload (server: teardown old, fresh upload; uses lib/mux/asset + lib/mux/upload)
  lib/webhook.ts  ← handleWebhookEvent (source of truth) — idempotency inline
  lib/playback.ts ← resolvePlayback (entitlement → token, draft-aware)
  components/workout-video.tsx   ← <WorkoutVideo> (public programmes, client)
  components/secure-video-player.tsx ← <SecureVideoPlayer> (admin preview, client)
  hooks/use-playback-token.ts     ← shared token-fetch state hook

cms/admin/components/video-field.tsx   ← Coach-facing Payload field
  - leaf-level useField writes, derives dayId from path, upload/ready/replace UX
  - "Replace Video" (ready) + "Try Again" (errored) both call POST /api/mux/replace
```

### Data Model (single source of truth)

`Programme → phases[] → days[] → workout → video { uploadId, assetId, playbackId, status }`

- Mux identifiers (`uploadId`, `assetId`, `playbackId`) are internal details.
- Application reasoning uses only the `video` group + `status` (`none | uploading | ready | errored`).
- The `workout.video` group is the coach-facing source of truth (never Mux IDs).

### Webhook is Source of Truth (Point 11)

1. POST `/app/api/mux/webhook` verifies signature via `mux.webhooks.verifySignature` over the raw body.
2. Parses event → extracts `passthrough = { programmeId, dayId }` (nested under `new_asset_settings` for `video.upload.asset_created`, directly on `data` for `video.asset.*`).
3. Loads programme, finds the day's workout.
4. **Idempotency guards (replacing the removed `nextVideoStatus` state machine):** if the stored state already matches the event's asset/playback ids, skip the write; only writes when a genuine change occurred.
5. Persists result back to `workout.video` (ready → stores playbackId; replace video with a new asset id still applies).
6. The webhook—not the browser—decides when the video is ready.

### Webhook Idempotency (was "Idempotent State Machine")

- `video.upload.asset_created` → sets status `uploading`, clears playbackId; skipped if already `uploading` with the same `assetId`.
- `video.asset.ready` → sets status `ready` + playbackId; skipped if already `ready` with the same `assetId` AND `playbackId`.
- `video.asset.errored` → sets status `errored`; skipped if already `errored`.
- A genuine "replace" (new asset id from a fresh upload) always applies even when currently `ready`/`uploading` — so replacements are not swallowed by the duplicate guards.
- Covered by `features/video/lib/webhook.test.ts`.

### Upload Flow (Points 9 & 10)

1. Coach clicks "Upload workout video" in Payload admin.
2. Server (`POST /api/mux/upload`) verifies admin/coach, then:
   - Creates a Mux Direct Upload with `new_asset_settings.passthrough = { programmeId, dayId }` and **always `playback_policies: ["signed"]`** (assets are never `public`; `isPreview` is not read at upload time — it is applied later at playback).
   - Returns `{ url, uploadId }` (does not persist; VideoField writes `status: "uploading"`).
3. Browser uploads directly to Mux via `<MuxUploader>`; on success VideoField polls through to `ready`.

### Replace Video Flow (Points 14 + `a73a196`)

`POST /app/api/mux/replace` (admin/coach only, Zod-validated `{ programmeId, dayId }`) → `replaceVideoUpload` (`features/video/lib/replace.ts`):

1. Reads the current stored `workout.video` state (assetId, uploadId) from Payload.
2. **Deletes the old Mux asset** (`lib/mux/asset.ts` `deleteAsset`, 404 = already gone). Deleting the asset also invalidates its playback IDs on Mux, so any in-flight signed tokens for the old video stop working. Done **before** creating the new upload — no window with two live assets for one day.
3. **Cancels the old upload** only if it never produced an asset (`deleteUpload`, 400/404-safe — an upload that already became an asset is immutable on Mux's side).
4. **Creates a fresh Direct Upload** (always-signed, same as the initial upload).
5. **Resets the stored `workout.video`** to `{ newUploadId, assetId: null, playbackId: null, status: "uploading" }` atomically so the Payload doc is consistent before the webhook fires.
6. Existing idempotent webhook takes over for the new asset — **no webhook changes were needed** (a new asset ID is never swallowed by the duplicate guards).

**VideoField UX**: in the `ready` state a **Replace Video** button calls `/api/mux/replace`; in the `errored` state a **Try Again** button reuses the same path. The form state is mirrored immediately and the MuxUploader is remounted (via a `setTimeout` tick after clearing `uploadURL`) so it doesn't reuse stale internal state from the previous upload session.

### Entitlement-Gated Playback (Points 12 & 13)

`GET /app/api/mux/playback?programmeId=&dayId=`:

- Resolves the day's workout; returns `not-ready` unless `status === "ready"` with a playbackId.
- **Public preview** (`workout.isPreview === true`) → any visitor (authenticated or not) is granted a signed token. Preview determination happens here at request time, not at upload.
- **Admin/coach owner** (`currentUser.role` is `admin`/`coach`) → resolves against the **draft** (`draft: isOwner`, bypasses purchase check) and mints a token.
- **Purchased customers** → resolve against the **published** programme; require an authenticated user with a completed `Purchases` record (`hasProgrammeAccess`) before a token is minted. Anonymous/non-entitled users get `unauthorized`.
- All three grant paths issue the **same short-lived signed token** (1h expiry, 2h duration limit) — the difference is _who_ is granted a token, not the token itself.
- Kore decides entitlement; Mux only delivers. Client never supplies a token.

### VideoField state handling

- Writes each leaf sub-field (`uploadId`, `assetId`, `playbackId`, `status`) directly via `useField(...).setValue` rather than a synthetic group value, so Payload's dirty-checking/submit payload reflect the change immediately.
- `dayId` is derived from the field path (`phases.N.days.N.workout.video`) via `resolveDayId`.
- A video only counts as "meaningful" when `status` is non-null (prioritises live form state over `initialData`).
