# Active Context

## Current Focus

**Phase 4B — Infrastructure & Polish.**

Mux video pipeline is implemented and admin upload/preview is verified. Current focus is validating the remaining Mux paths and completing Phase 4B polish.

## Recently Completed

- Mux admin upload → webhook → ready → signed playback verified.
- Mux Replace Video / Try Again flow implemented.
- Initial database migration committed.
- CI migration and environment configuration updated.
- Seed script updated to use the real images dropped into `scripts/seed/assets/` (programme covers, nutrition guide covers, and branding hero/about/exercise).
- Seed programme data re-aligned with the `programmes` collection: removed legacy `videoUrl`, moved workout `exercises` to explicit `{ exerciseKey, sets, reps, restTime }` matching the schema.
- Webhook tests re-aligned with the current video replace flow (attemptId guard, `deleteAsset`/`oldAssetId` cleanup, kv-lock mocks).

## Next Steps

- Verify paying-member Mux playback.
- Verify public preview playback.
- Live-verify Replace Video and Try Again.
- Implement purchase/confirmation emails.
- Add loading, error, and empty states.
- Integrate Sentry.
- Complete responsive/accessibility polish and README update.

## Active Issues

- Member/public Mux playback still needs live verification.
- Replace Video flow still needs live verification.
- Preview and production currently share the Neon database.
- Sentry is configured only through environment stubs; integration is not implemented.
