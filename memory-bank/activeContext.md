# Active Context

## Current Focus

**Mux Video Streaming Implementation** — Wire up the production entitlement flow for video delivery. Two distinct layers: Mux signed playback (content protection) and app-side entitlement guard (authorization) — kept separate, not conflated.

## Immediate Next Steps

1. Add Mux environment variables to `.env.example` (API keys + signing key pair).
2. Implement video upload pipeline (map `private-media` videos to Mux assets, signed playback policy).
3. Build entitlement guard route (auth → purchase check) that mints short-lived signed-playback tokens.
4. Replace hardcoded test player with production integration.

## Critical Recent Decisions

- **Video Delivery → Mux Video**: Architecture decided in `docs/video-streaming.md`. App owns auth/entitlement; Mux owns delivery. No DRM/watermarking initially. Supersedes previous S3/R2 signed-URL approach.
- **Protection scope finalized**: Mux signed playback + short-lived token + entitlement check is the entire piracy-protection strategy (Udemy-equivalent). No further escalation planned.
- **CMS Routing**: Single-canonical root (`/` → home page via `CmsPage`), internal links use `pageHref` utility, redundant `/home` static page removed.

## Active Issues/Blockers

- **Mux Setup**: No Mux environment variables in `.env.example`. Upload pipeline, signed-playback flow, and entitlement guard not implemented.
- **Environment**: Preview and production share the same Neon database (acceptable for demo stage, but needs separation for multi-environment use).

## Constraints (Active)

- Do not modify `app/(payload)/` except for dark-mode/theme isolation.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` after Payload schema changes.
- Never trust client-side authentication state.
- Signup must force `customer` role.
- Direct Purchase creation restricted to seed script only.
- Mux signing key must never be exposed client-side.
