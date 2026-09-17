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

- **Public videos:** Programme previews and free-programme content stay on signed playback — preview videos are minted anonymously (`isPreview`), free-programme videos require an authenticated member but no purchase.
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
