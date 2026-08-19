# Tech Context

## Stack

- **Frontend**: Next.js (App Router), React 19, Tailwind v4, shadcn/ui.
- **Backend**: Payload CMS 3, PostgreSQL, TypeScript 5.
- **State**: TanStack Query (client), Server Actions (mutations).
- **Forms**: React Hook Form + Zod v4.
- **Payments**: Stripe.
- **Storage**: S3-compatible (Supabase dev, R2 prod).
- **Video**: Mux (implemented/upload/webhook/playback pipeline), signed playback for entitlement-gated streaming.
- **Email**: Resend (configured).
- **Testing**: Vitest.

## Setup & Commands

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Lint code
pnpm test         # Run tests
pnpm generate:types # Regenerate Payload types (REQUIRED after schema changes)
pnpm seed         # Populate demo data (guarded in prod)
pnpm migrate      # Run DB migrations
```

## Mux Implementation Details

- **Mux Node SDK**: `@mux/mux-node@^15.0.0` (confirmed via `node_modules/@mux/mux-node/package.json`).
  - Direct Upload: `mux.video.uploads.create({ cors_origin, new_asset_settings: { playback_policies, passthrough } })`
  - Webhook verification: `mux.webhooks.verifySignature(body, headers, secret)` (used via `unwrap` helper).
  - Signed playback: `mux.jwt.signPlaybackId(playbackId, { keyId, keySecret, expiration })`.
- **Payload Custom Field**: `cms/admin/components/video-field.tsx`
  - Uses `useField` hook with path-derived `dayId` (`{ programmeId, dayId }` from URL).
  - Real UX: upload → processing → ready → replace states with Mux progress/events.
- **Route Structure** (`/app/api/mux/*/route.ts`):
  - `POST /api/mux/upload`: create Direct Upload (server, uses `isPreview` from workout to set playback policy).
  - `POST /app/api/mux/webhook`: verify signature → idempotent state machine → update Payload.
  - `GET /app/api/mux/playback`: entitlement gate → short-lived signed token (or public preview).
