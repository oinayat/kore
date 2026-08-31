# Active Context

## Current Focus

**Mux Video Streaming — hardened, stable, and verified working end-to-end.** An admin can upload a Mux video, the MuxPlayer appears in the admin preview, and the admin can watch it — confirming upload → webhook → ready → token-minted preview playback works. The admin **Replace Video** flow has just been added (still needs a live spot-check). Business focus is on the remaining Phase 4B polish items (emails, error/loading states, Sentry).

## Recent Progress

The Mux video pipeline is complete and hardened through the latest commit series, with a new **Replacing a Video** capability landed in the most recent local commit (`a73a196 feat: add replace video initial`, unpushed):

- **Data model wired**: `workout.video { uploadId, assetId, playbackId, status }` group is a real coach-facing Payload field (`cms/admin/components/video-field.tsx`), now registered in the admin import map and deeply nested inside `Programme → phases[] → days[] → workout.video`.
- **Upload**: `POST /api/mux/upload` creates a Mux Direct Upload server-side with `passthrough = { programmeId, dayId }`, then persists `status: "uploading"`. Browser uploads direct to Mux via `<MuxUploader>`. **All assets are always created with a `signed` playback policy** — the server does NOT read `isPreview` at upload time (Option A: a leaked playbackId from the public programme API is useless without a token).
- **Webhook**: `POST /api/mux/webhook` verifies the Mux signature over the raw body, then `handleWebhookEvent` applies the event via **inline idempotency guards** (the old pure `nextVideoStatus` state machine was removed as obsolete). The webhook remains the single source of truth for `processing`/`ready`.
- **Playback**: `GET /api/mux/playback` mints short-lived signed tokens after entitlement. Owners (admin/coach) resolve against **drafts**; everyone else (public preview + paying customers) only ever sees the published programme. Purchase entitlement is scoped server-side via `hasProgrammeAccess`.
- **Frontend**: `<WorkoutVideo>` (public programmes) and `<SecureVideoPlayer>` (admin VideoField) both use the shared `usePlaybackToken` hook + `fetchPlaybackToken` client; all token/entitlement logic stays server-side.
- **VideoField**: now writes each leaf sub-field directly via `useField(...).setValue`, prioritising meaningful form state over `initialData`, deriving `dayId` from the field path, and polling through the `ready` state to auto-refresh the preview.
- **Tailwind v4 + shadcn/ui in admin**: the Payload admin is styled with Tailwind v4 via scoped `.twp` CSS, sharing the suite's `base.css` tokens; the custom shadcn components (`components/ui/*`) drive both the app and the admin fields.
- **First migration committed**: `migrations/20260827_175841_initial`.
- **CI sync**: `.env.example` and CI config updated; CI now applies `pnpm payload migrate` against an ephemeral Postgres 16 service before building.
- **Payload-generated files excluded** from lint and Prettier (`migrations/**`, `importMap.js`, `payload-types.ts`).
- **Verified live (admin upload)**: An admin uploads a Mux video → the readiness flow completes → the MuxPlayer renders in the VideoField admin preview and the admin can watch it. This confirms end-to-end: Direct Upload → webhook (source of truth) → `ready` state → `/api/mux/playback` mints a valid signed token that the admin player consumes. It also confirms the admin preview path works under admin auth (including draft playback for content owners).
- **Replace Video (new, `a73a196`)**: Coaches can now replace an existing workout video. `POST /api/mux/replace` (admin/coach only, Zod-validated body) → `replaceVideoUpload` (`features/video/lib/replace.ts`) reads the current stored state, **deletes the old Mux asset first** (`lib/mux/asset.ts` `deleteAsset`, 404-safe — this invalidates any in-flight signed tokens), **cancels the old pending upload** if it never became an asset (`deleteUpload`, 400/404-safe), creates a fresh always-signed Direct Upload, then atomically resets the stored `workout.video` to `{ newUploadId, assetId: null, playbackId: null, status: "uploading" }`. The existing idempotent webhook takes over for the new upload (no webhook changes needed). The VideoField wires a **Replace Video** button in the `ready` state and a **Try Again** button in the `errored` state, both calling `/api/mux/replace`; the form state is mirrored immediately and the MuxUploader remounts via a `setTimeout` tick so it doesn't reuse stale internal state. (`app/api/mux/replace/route.ts`, `lib/mux/asset.ts`, `features/video/lib/replace.ts`.)

## Immediate Next Steps

1. **Confirm member/public playback paths** with real uploads: verify paying members receive a playable signed player on the programme day page, and that public previews (`isPreview`) play without purchase.
2. **Spot-check the Replace Video flow live**: exercise the admin **Replace Video** path (replace a `ready` video; confirm old asset is deleted on Mux, the new upload completes via the webhook, and a stale-form/page-reload does not revert) and the **Try Again** path from the `errored` state.
3. Continue Phase 4B polish (custom purchase emails, error/loading/empty states, Sentry integration).

## Critical Recent Decisions

- **Always-signed playback (Option A)**: every Mux asset is created `signed`; `isPreview` is pure application state, evaluated only at playback time by `resolvePlayback` (anyone may receive a token for a preview). This means a `playbackId` leaked through the public programme API is useless without a token, and toggling `isPreview` in Payload takes effect immediately with no Mux re-sync. Supersedes the earlier `public`/`signed`-based-on-`isPreview` policy.
- **Webhook idempotency**: the pure `nextVideoStatus` state machine (`features/video/lib/state.ts`) was **removed** as obsolete — idempotency guards are now inline in `handleWebhookEvent` (`features/video/lib/webhook.ts`), keyed on the exact stored asset/playback ids so duplicate deliveries no-op but a genuine "replace video" (new asset id) still applies. Covered by `features/video/lib/webhook.test.ts`.
- **Draft playback for owners**: `resolvePlayback` uses `draft: isOwner` so admins/coaches preview unpublished work; everyone else only ever gets the published programme. Prevents a draft change leaking to paying members before publishing.
- **Admin design system**: Tailwind v4 + shadcn/ui (`base-maia` style, Base UI) scoped into the Payload admin via `.twp`/`.no-twp` in `app/(payload)/custom.scss`; app + admin share `app/(app)/styles/base.css` tokens.
- **Video field state**: leaf-level `useField` writes beat a synthetic group value — Payload dirty-checking and submit payload reflect changes immediately, and stale nested re-renders can't rebuild the group.
- **Migrations committed & CI-validated**: source-controlled migrations with a CI job that runs them against fresh Postgres — `pnpm migrate:create` then `pnpm migrate`, followed by `pnpm build`.
- **No `beforeChange` ownership guard**: still deferred; the webhook-side idempotency is the primary defence against stale-form/double-delivery overwrites.
- **Replace-video teardown ordering (`a73a196`)**: when replacing a video, the old Mux asset is deleted **before** the new upload is created (no window with two live assets for one day; deleting the asset also invalidates in-flight signed tokens), and the old upload is only cancelled if it never produced an asset (`deleteUpload` tolerates the already-immutable case with a 400/404). The stored `workout.video` is reset atomically to `uploading` so the Payload doc is consistent before the next webhook event.

## Active Issues/Blockers

- **Member/public verification outstanding**: real Mux credentials are in use (admin upload works), but the paying-member and public-preview playback paths should still be spot-checked once a member purchase + a preview workout exist.
- **Replace-video verification outstanding**: the Replace Video route/UX is implemented and committed locally (`a73a196`) but **not yet validated live** — the old-asset deletion on Mux, successful re-upload via the webhook, and the errored-state Try Again path should be spot-checked.
- **Environment**: Preview and production share the same Neon database (acceptable for demo stage).
- **Member/preview auth**: `/api/mux/playback` relies on `getCurrentUser()` (Payload cookie) — confirmed for admin sessions; verify the same route serves entitled customers and unauthenticated public previews as expected.
- **Sentry**: env stubs (`SENTRY_DSN`/`SENTRY_ENABLED`) exist in `.env.example` and CI, but Sentry is **not yet integrated** in code (flag default off).

## Constraints (Active)

- Do not modify `app/(payload)/` except for admin theme/styling isolation.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Run `pnpm migrate:create` when the schema changes; commit the generated migration.
- Never trust client-side authentication state.
- Signup must force `customer` role.
- Mux signing/private key must never be exposed client-side.
- Don't hand-edit generated files: `payload-types.ts`, `migrations/**`, `app/(payload)/admin/importMap.js`.
