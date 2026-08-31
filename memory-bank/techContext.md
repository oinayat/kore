# Tech Context

## Stack

- **Frontend**: Next.js (App Router, `next@16`), React 19, Tailwind v4, shadcn/ui (`base-maia` style, Base UI primitives).
- **Backend**: Payload CMS 3 (`payload@3.86`), PostgreSQL (Neon), TypeScript 5.
- **State**: TanStack Query (client), Server Actions (mutations).
- **Forms**: React Hook Form + Zod v4.
- **Payments**: Stripe (`stripe@22`).
- **Storage**: S3-compatible (Supabase dev, R2 prod) — public `media` only.
- **Video**: Mux (`@mux/mux-node`, `@mux/mux-uploader-react`, `@mux/mux-player-react`) — upload/webhook/playback pipeline with signed, entitlement-gated playback.
- **Email**: Resend (configured).
- **Testing**: Vitest 4 (node env).

## Setup & Commands

```bash
pnpm dev            # Start dev server
pnpm build          # Production build
pnpm start          # Start production server
pnpm lint           # Lint code
pnpm lint:fix       # Lint + autofix
pnpm test           # Run unit tests
pnpm generate:types # Regenerate Payload types (REQUIRED after schema changes)
pnpm migrate:create # Generate a new migration (REQUIRED after schema changes)
pnpm migrate        # Run DB migrations
pnpm seed           # Populate demo data (guarded in prod)
```

## Key Dependencies

- **UI**: `@base-ui/react`, `class-variance-authority`, `tailwind-merge`, `clsx`, `tw-animate-css`, shadcn `base-maia` style; icons via `@phosphor-icons/react` + `@hugeicons/react`.
- **Mux**: `@mux/mux-node`, `@mux/mux-uploader-react`, `@mux/mux-player-react`.
- **Next.js is Next 16** — consult `node_modules/next/dist/docs/` before writing Next code (breaking changes vs training data).

## Styling & Theming

- **App CSS**: `app/(app)/styles/globals.css` imports Tailwind v4 (`@import "tailwindcss"`), `tw-animate-css`, and `shadcn/tailwind.css`.
- **Tokens**: `app/(app)/styles/base.css` defines semantic CSS variables (background, primary/volt, muted, ring, etc.) and `@theme inline` mappings + dark mode via `.dark`.
- **Payload admin styling**: `app/(payload)/custom.scss` scopes Tailwind v4 into the admin via `.twp` class (with `.twp.no-twp` to revert individual elements), importing the same `base.css` tokens — this is why admin components (VideoField's `Button`/`Card`) render styled.
- **shadcn config**: `components.json` (style `base-maia`, `rsc: true`, icon library `phosphor`, `baseColor: olive`); UI primitives live in `components/ui/` (button, button-link, card, input, field, label, separator, dropdown-menu, sheet, accordion, skeletons...).

## Mux Implementation Details

- **Mux Node SDK**: `@mux/mux-node@^15`.
  - Direct Upload: `mux.video.uploads.create({ cors_origin, new_asset_settings: { playback_policies: ["signed"], passthrough } })` — playback policy is **always** `signed`; `isPreview` is never read at upload.
  - Webhook verification: `mux.webhooks.verifySignature(body, headers, secret)` (used via `unwrap` helper in `lib/mux/webhook.ts`).
  - Signed playback: `mux.jwt.signPlaybackId(playbackId, { keyId, keySecret, expiration, playbackDurationLimit })`.
- **Payload Custom Field**: `cms/admin/components/video-field.tsx`
  - Each leaf sub-field (`uploadId`, `assetId`, `playbackId`, `status`) read/written via `useField`; `dayId` derived from the field path.
  - Real UX: none → uploading (MuxUploader + polling) → ready (SecureVideoPlayer preview + **Replace Video** button) → errored (with **Try Again** button). Both Replace/Try-Again call `POST /api/mux/replace`.
- **Route Structure** (all under `app/api/mux/`):
  - `POST /api/mux/upload`: verify admin/coach → create Direct Upload (**always `playback_policies: ["signed"]`**) → return `{ url, uploadId }`. Does not read `isPreview` (that's a playback-time decision).
  - `POST /api/mux/webhook`: verify signature → `handleWebhookEvent` with inline idempotency guards → update Payload.
  - `GET /api/mux/playback`: entitlement gate (draft-aware for owners) → short-lived signed token.
- `POST /api/mux/replace`: verify admin/coach → `replaceVideoUpload` (`features/video/lib/replace.ts`) → delete old asset/upload, create fresh Direct Upload, reset stored video state → return `{ url, uploadId }`. Used by the VideoField's "Replace Video" / "Try Again" buttons.
- **Mux asset teardown helpers** (`lib/mux/asset.ts`): `deleteAsset` (404-safe) and `deleteUpload` (400/404-safe, tolerates uploads that already became assets).
- **Note**: the old pure `nextVideoStatus` state machine (`features/video/lib/state.ts`) was removed; idempotency is now inline in `features/video/lib/webhook.ts`.

## Lint / Prettier / Generated Files

- ESLint flat config (`eslint.config.mjs`) with `eslint-config-next` (core-web-vitals + typescript).
- Generated files are **ignored** by both ESLint and Prettier: `migrations/**`, `app/(payload)/admin/importMap.js`, `payload-types.ts`, plus standard `.next/out/build` ignores.
- Never hand-edit `payload-types.ts` or committed migrations; regenerate with `generate:types` / `migrate:create`.

## CI (GitHub Actions)

- Jobs: lint, type-check (`tsc --noEmit`), unit tests, and a `build` job that spins up a PostgreSQL 16 service, runs `pnpm payload migrate`, then `pnpm build`.
- Dummy/fallback env (S3, Mux, Resend, Sentry) supplied for CI via `secrets || fallback` patterns — see `.github/workflows/ci.yml` and `.env.example` (kept in sync).
