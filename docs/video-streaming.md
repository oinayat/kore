# Video Streaming Engineering Notes

## Delivery

- Use **Mux Video** instead of building video infrastructure internally.
- Mux handles:

  - Transcoding/encoding
  - Multiple quality renditions
  - HLS and segmentation
  - Adaptive Bitrate Streaming (ABR)
  - CDN delivery
  - Video playback infrastructure

- Use **Mux Player** on the Next.js side.

## Two Layers of Paid Video Security

Two separate concerns, don't conflate them:

1. **Content protection (Mux)** — stops reusable/public URLs and unauthorized playback at the delivery level. Solved entirely by Mux signed playback + short-lived JWT.
2. **Entitlement guard (Kore)** — decides _who is allowed to ask_ for a playback token in the first place. Same role as a standard `protect` auth middleware; lives in the app, not in Mux.

Flow:
**Authentication → Entitlement check (Kore) → Short-lived Mux JWT (Mux) → Mux streaming**

- Kore controls authorization and entitlement.
- Mux controls secure video delivery.
- The browser must **never determine whether a user can watch a video.**

## Paid Video Rules

- Use **signed Mux playback**, not public playback.
- Require server-side authentication.
- Require server-side programme entitlement checks (Payload `Purchases`).
- Use short-lived playback JWTs, scoped to a single asset.
- Keep Mux signing credentials server-side only, never sent to the client.
- Use playback restrictions (e.g. referrer domain) where appropriate.

## Protection Target

Protect against:

- Unauthenticated access.
- Access to programmes the user has not purchased.
- Public/reusable video URLs.
- Expired playback access.
- Casual sharing of playback access.
- Unauthorized external embedding where restrictions can prevent it.

**Goal:** Secure authorized content access, not guarantee zero piracy. This is Udemy-level protection, not DRM-level.

## Not Implementing Initially

- **DRM:** Not initially required due to added licensing, compatibility, and operational complexity. Can be added later through Mux.
- **Forensic watermarking:** Not initially required. Helps identify leaks but does not prevent them.
- **Custom screen-recording/anti-piracy systems:** Not implementing because they cannot reliably stop determined users.
- **Custom video infrastructure:** No custom transcoding, HLS, CDN, or streaming infrastructure. Mux already provides these.

## Content Types

- **Public videos:** Programme previews and intentionally free content can use public Mux playback.
- **Purchased programme videos:**
  **Authentication → Entitlement check → Short-lived signed playback → Mux streaming**

## Future Protection

If stronger protection is needed, evaluate:

- Mux DRM
- Forensic watermarking
- Additional playback restrictions
- Abuse monitoring

The current Mux architecture supports these future upgrades.

## Core Principle

> **Kore decides who can watch. Mux securely delivers the video.**

---

## Implementation

### Architecture layout

Video business logic lives in `features/video/` (co-located with the upload,
webhook, and playback concerns); raw Mux plumbing lives in `lib/mux/` (the
Mux client/config layer, analogous to `lib/stripe/`); the coach-facing Payload
admin field lives in `cms/admin/components/VideoField.tsx` (the repo's admin
component convention).

```
lib/mux/                     # Mux integration layer (config/plumbing)
  client.ts                  # Mux client singleton
  upload.ts                  # createDirectUpload (Direct Upload)
  playback.ts                # signPlaybackToken (signed playback JWT)
  webhook.ts                 # verifyWebhookEvent (signature verification)

features/video/
  lib/types.ts               # VideoStatus + WorkoutVideo + passthrough types
  lib/state.ts               # pure idempotent status state machine
  lib/repository.ts          # find/update workout.video within a programme
  lib/upload.ts              # createVideoUpload (server-side, Point 9/10)
  lib/webhook.ts             # handleWebhookEvent (source of truth, Point 11)
  lib/playback.ts            # resolvePlayback (entitlement → token)
  components/workout-video.tsx  # <WorkoutVideo video={...} /> (Point 13)

cms/admin/components/VideoField.tsx  # coach-facing Payload field (Point 8)
app/api/mux/upload/route.ts          # POST create Direct Upload
app/api/mux/webhook/route.ts         # POST verified asset events
app/api/mux/playback/route.ts        # GET entitlement-gated playback token
```

### Data model (unchanged)

`Programme → phases[] → days[] → workout → video { uploadId, assetId,
playbackId, status }`. Mux fields are kept internally (Point 7); the rest of
the application reasons only about `workout.video`.

### Video status state machine (Point 14)

```
none → uploading → processing → ready
              ↘        ↘
              errored   errored
```

`nextVideoStatus(current, transition)` is a pure, idempotent reducer: a video
may only move forward along the graph, never backwards. This is what makes the
webhook safe against duplicate / out-of-order Mux deliveries (Point 15) — a
late `processing` event can never downgrade an already-`ready` video.

### Upload flow (Points 9 & 10)

1. Coach clicks "Upload workout video" in the Payload admin Video field.
2. `POST /api/mux/upload` with `{ programmeId, dayId }` (admin/coach only).
3. Server loads the programme, resolves the day, and reads `isPreview` so the
   signed/public playback policy **cannot be spoofed by the client**.
4. Server creates the Mux Direct Upload, attaching
   `new_asset_settings.passthrough = { programmeId, dayId }`.
5. Server persists `workout.video = { uploadId, status: "uploading" }`.
6. Browser receives `{ url, uploadId }`, then uploads video bytes directly to
   Mux (`<MuxUploader>`). Payload never handles the large file.

### Webhook (Point 11 — source of truth)

Mux publishes `video.asset.created` / `video.asset.ready` / `video.asset.errored`.
The webhook:

1. Verifies the `Mux-Signature` over the **raw** body (`mux.webhooks` helper).
2. Reads `data.passthrough` → `{ programmeId, dayId }`.
3. Loads the programme, finds the day's workout.
4. Applies the idempotent transition (`ready` stores the playback id; Point 12).
5. Writes the result back to `workout.video`.

The webhook — not the browser — is what ultimately says "the video is ready."

### Playback (docs above + entitlement)

`GET /api/mux/playback?programmeId=&dayId=`:

- Public preview → playback id, no token.
- Purchased video → authenticated user with a completed `Purchases` record,
  then a short-lived signed token scoped to the single asset.
- Admin/coach (content owners) → may preview any video in the admin.

Kore decides entitlement; Mux only delivers. The client never supplies a token.
