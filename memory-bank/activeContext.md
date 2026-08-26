# Active Context

## Current Focus

**Mux Video Streaming Implementation** — Wire up the production entitlement flow for video delivery. Two distinct layers: Mux signed playback (content protection) and app-side entitlement guard (authorization) — kept separate, not conflated.

## Recent Progress

Completed the core Mux video pipeline:

- **Data model wired**: `workout.video { uploadId, assetId, playbackId, status }` group is now a real coach-facing Payload field (`cms/admin/components/video-field.tsx`), no longer `hidden`.
- **Upload**: `POST /api/mux/upload` creates a Mux Direct Upload server-side, attaches app metadata (`passthrough = { programmeId, dayId }`), persists `uploading`, returns signed URL. The browser uploads direct to Mux via `<MuxUploader>`.
- **Webhook**: `POST /api/mux/webhook` verifies the Mux signature over the raw body, and via a pure idempotent state machine (`features/video/lib/state.ts`) updates `workout.video` — the webhook is the source of truth for `processing`/`ready`. Handles duplicate/out-of-order events (Point 15).
- **Playback**: `GET /api/mux/playback` enforces entitlement (auth → `Purchases` check) and mints short-lived signed tokens for purchased content; public previews return a public playback id; admins/coaches may preview any video.
- **Frontend**: `<WorkoutVideo>` abstraction in the programmes content; removed Mux terminology from app-facing components.
- **Seed fix**: `scripts/seed.ts` no longer uses the stale `muxStatus` field.

## Immediate Next Steps

1. Add real Mux credentials to `.env.local` (`MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET`).
2. Verify end-to-end with a live upload + webhook (local via a tunnel, or a configured Mux webhook URL).
3. Confirm the admin VideoField preview path works with real playback under admin auth.

## Critical Recent Decisions

- **Video Delivery → Mux Video**: Architecture decided in `docs/video-streaming.md`. App owns auth/entitlement; Mux owns delivery. No DRM/watermarking initially.
- **Protection scope**: Mux signed playback + short-lived token + entitlement check is the full piracy-protection strategy (Udemy-equivalent).
- **Route naming**: `/api/mux/upload`, `/api/mux/webhook`, `/api/mux/playback` (consistent `/api/mux/*` namespace).
- **No `beforeChange` ownership guard**: Docs do NOT confirm the admin stale-form-overwrite race; per plan discipline it was deferred until reproduced against the real implementation. The webhook-side idempotent state machine is the primary defence.

## Active Issues/Blockers

- **Mux env vars**: needed in `.env.local` for upload/webhook/playback to function. `.env.example` already documents them.
- **Environment**: Preview and production share the same Neon database (acceptable for demo stage).
- **Admin preview auth**: the VideoField preview relies on `getCurrentUser()` reading the Payload cookie in the `/api/mux/playback` route — verify this works for admin sessions.

## Constraints (Active)

- Do not modify `app/(payload)/` except for dark-mode/theme isolation.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Never trust client-side authentication state.
- Signup must force `customer` role.
- Mux signing key must never be exposed client-side.
