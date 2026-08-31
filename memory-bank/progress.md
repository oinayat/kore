# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish** (Mux Video pipeline is complete and hardened; moving through remaining polish items).

## Completed Milestones

- **Foundation**: Project setup, CI/CD, Husky/lint-staged, Memory Bank structure.
- **CMS Core**: Payload CMS, role-based access, drafts, Lexical editor, Live Preview.
- **CMS Model Restructure**: Programme documents are now self-contained `Programme → phases[] → days[] → workout` (single document; no separate Phase/Day/Workout collections).
- **Authentication**: Server-side auth, protected dashboard, Stripe webhook integration, purchase flow, `features/billing/access` (purchase entitlement).
- **Frontend**: Tailwind v4, dark mode, shadcn/ui (`base-maia`/Base UI), responsive design, SEO pages.
- **Admin Design System**: Tailwind v4 + shadcn/ui integrated into the Payload admin via scoped `.twp` CSS sharing the app's token set.
- **Content Management**: Page builder with reusable blocks, Globals (Header/Footer/SiteSettings), Nutrition Guides, Enquiries.
- **Branding**: Full KORE brand system (components, admin UI, favicons).
- **Email**: Resend adapter configured and DNS verified (admin password-reset flow working).
- **Video**: Mux pipeline implemented **and hardened**: coach-facing VideoField (leaf-level state writes), `POST /api/mux/upload`, `POST /api/mux/webhook` (inline idempotency guards + tests, state machine removed), `GET /api/mux/playback` (draft-aware entitlement), `POST /api/mux/replace` (Replace Video: deletes the old asset/upload via `lib/mux/asset.ts` teardown helpers, creates a fresh Direct Upload, resets stored video state to `uploading`), `<WorkoutVideo>` + `<SecureVideoPlayer>` + `usePlaybackToken`, webhook test suite. **Playback is always-signed** — `isPreview` is decided at playback time, all assets use `playback_policies: ["signed"]`.
- **Routing**: Single-canonical CMS routing implemented.
- **Migrations**: First source-controlled migration committed (`migrations/20260827_175841_initial`); CI applies migrations against ephemeral Postgres before building.
- **CI / env sync**: `.env.example` and `.github/workflows/ci.yml` updated and kept in sync (incl. Mux/Resend/S3/Sentry dummy values); generated files excluded from lint/Prettier.

## Remaining Tasks

### High Priority (Current Focus)

- [x] **Mux Video — admin upload verified**: an admin uploads a Mux video; the MuxPlayer appears in the VideoField preview and plays (upload → webhook → ready → signed-token preview). Confirms admin preview auth + draft playback for owners.
- [ ] **Mux Video — member/public playback spot-check**: verify a paying member sees a playable signed player on the programme day page, and a public preview (`isPreview`) plays without purchase.
- [ ] **Mux Video — Replace flow spot-check**: `POST /api/mux/replace` + `features/video/lib/replace.ts` + `lib/mux/asset.ts` + VideoField "Replace Video"/"Try Again" buttons are implemented (`a73a196`, committed locally) but **not yet validated live** — confirm old asset deletion on Mux, successful re-upload via webhook, and no stale-form/page-reload revert.
- [ ] **Seed Images**: Implement remote URL strategy for Unsplash/Pexels images (replace in-memory solid-color PNGs).

### Phase 4B (Next)

- [ ] **Email Flows**: Implement custom application emails (purchase confirmations, receipts) using Resend.
- [ ] **Error Handling**: Add loading, error, and empty states across the app.
- [ ] **Polish**: Responsive polish, accessibility checks.
- [ ] **Monitoring**: Integrate Sentry (env stubs in `.env.example`/CI exist; not yet implemented in code).
- [ ] **Documentation**: Update README.md (boilerplate removed; verify accuracy).

### Future (Phase 5+)

- [ ] Manual admin walkthrough verification (Globals, Pages builder, collections).

## Known Issues

- **Shared Database**: Preview and production share the same Neon database (acceptable for demo, needs separation for production).
- **Email Gaps**: Resend is verified, but no custom purchase/confirmation emails are sent yet.
- **Video Gaps**: Admin upload → preview playback confirmed working. Remaining gaps: (1) a spot-check that paying-member and public-preview playback render a playable player (requires a member purchase + a preview workout to exercise), and (2) a live spot-check of the **Replace Video** flow (`POST /api/mux/replace` implemented locally in `a73a196` but not yet validated against real Mux credentials — old-asset deletion, successful re-upload via webhook, errored-state Try Again).
- **Sentry**: Not integrated — only env stubs exist.
- **Admin UI**: No custom admin dashboard welcome view (intentional).

## Constraints

- Do not modify `app/(payload)/` except for admin theme/styling isolation.
- Use `pnpm` exclusively.
- Run `pnpm generate:types` + `pnpm migrate:create` after Payload schema changes; commit generated migrations.
- Authentication must remain server-side; never trust client state.
- Signup must force `role: "customer"`.
- Public `media` is the only stored collection — video is Mux-only (no `private-media`).
- **All Mux assets are always created `signed`** — never create `public` playback policies; `isPreview` is a playback-time entitlement decision only.
- All email flows must use the configured Resend adapter.
- Don't hand-edit generated files (`payload-types.ts`, `migrations/**`, `app/(payload)/admin/importMap.js`).
