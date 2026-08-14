# Video Streaming Engineering Notes

## Delivery

### Chosen: Mux Video

Use Mux instead of building video infrastructure ourselves.

Mux handles the video-engineering problems:

- Transcoding / encoding
- Multiple quality renditions
- HLS (HTTP Live Streaming)
- Segmentation/chunks
- Adaptive Bitrate Streaming (ABR)
- CDN delivery
- Video playback infrastructure

### Why

These are solved infrastructure problems. As a solo developer, implementing and operating them ourselves adds significant complexity without providing useful product differentiation.

Use Mux Player on the Next.js side rather than building a custom video player.

---

## Content Types

### Public videos

Programme previews and other intentionally free videos can use public playback.

### Purchased programme videos

Paid videos require authorization before playback.

Flow:

User
→ authentication
→ programme entitlement/purchase check
→ authorized playback
→ short-lived signed playback access
→ Mux streaming

The application owns authentication and entitlement.
Mux owns video delivery.

---

## Protection Scope

Target: **the normal protection level expected from a serious course platform such as Udemy.**

We are protecting against:

- Unauthenticated access
- Users who did not purchase the programme
- Reusable/public video URLs
- Casual sharing of playback access

We are NOT attempting to make piracy impossible.

Once video reaches an authorized user's device, determined pirates can still record, extract, or redistribute it. Even major platforms such as Udemy have courses that eventually appear on piracy sites.

Therefore:

> Protect the service and enforce authorization; do not attempt an impossible zero-piracy system.

### Initial protection

Authentication
→ entitlement check
→ short-lived signed playback

### Not initially implementing

- Custom streaming infrastructure
- Custom transcoding/HLS pipeline
- DRM
- Forensic watermarking
- Extreme anti-piracy measures

These are escalation options only if the business later justifies them.
