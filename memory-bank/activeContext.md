# Active Context

## Current Focus

**Phase 4B — Infrastructure & Polish.**

Mux video pipeline is implemented and admin upload/preview is verified. Current focus is validating the remaining Mux paths and completing Phase 4B polish.

## Recently Completed

- Mux admin upload → webhook → ready → signed playback verified.
- Mux Replace Video / Try Again flow implemented.
- Mux playback live-verified end-to-end against real assets/entitlements: paying-member playback, public preview playback, and the Replace Video / Try Again flow all tested and working as expected.
- Development database separated from production (infra decision): preview/dev no longer share the same Neon database as production.
- Initial database migration committed.
- CI migration and environment configuration updated.
- Seed script updated to use the real images dropped into `scripts/seed/assets/` (programme covers, nutrition guide covers, and branding hero/about/exercise).
- Seed programme data re-aligned with the `programmes` collection: removed legacy `videoUrl`, moved workout `exercises` to explicit `{ exerciseKey, sets, reps, restTime }` matching the schema.
- Webhook tests re-aligned with the current video replace flow (attemptId guard, `deleteAsset`/`oldAssetId` cleanup, kv-lock mocks).
- Purchase/confirmation emails implemented with Resend: `features/billing/email.ts` builds+delivers the email through the configured adapter; `recordCompletedPurchase` in `features/billing/webhook.ts` resolves customer email/name and programme title after creating a verified purchase and sends the confirmation (best-effort, never breaks the webhook ack, and never duplicates on redelivery). Email + webhook unit tests added; full suite 64 tests pass, lint clean, build passes.

## Next Steps

- Add loading, error, and empty states.
- Integrate Sentry.
- Complete responsive/accessibility polish and README update.

## Active Issues

- Sentry is configured only through environment stubs; integration is not implemented.
- Purchase confirmation email is implemented but not yet live-verified end-to-end (requires a real Resend key + Stripe webhook invocation).
