# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish**

## Completed

- Project foundation, CI/CD, Husky/lint-staged, and Memory Bank established.
- Payload CMS and core CMS model implemented.
- Authentication, roles, dashboard protection, Stripe checkout/webhook, and purchase entitlements implemented.
- Frontend, responsive design, dark mode, SEO, and shadcn/ui implemented.
- Payload admin design system integrated.
- Page builder, Globals, Nutrition Guides, and Enquiries implemented.
- KORE branding implemented.
- Resend configured and admin password reset working.
- Mux video upload, webhook, signed playback, entitlement checks, admin preview, and replacement flow implemented.
- Canonical CMS routing implemented.
- Initial database migration committed.
- CI and environment configuration synchronized.
- Seed script updated to use the real gym/coaching images in `scripts/seed/assets/` (programme covers, nutrition guide covers, branding hero/about/exercise) instead of solid-colour placeholders.
- Seed programme data re-aligned with the current `programmes` collection: the legacy `videoUrl` field was removed (workouts now use the Mux `video` group) and each workout's `exercises` array now carries explicit `sets`/`reps`/`restTime` prescriptions matching the schema, instead of the old `exerciseKeys` list with hardcoded values.
- `features/video/lib/webhook.test.ts` re-aligned with the current webhook: mocks `@/lib/mux/asset` (`deleteAsset`), feeds the `withLock`/kv-lock mocks, adds the `attemptId` correlation-guard passthrough, and adds coverage for the `oldAssetId` superseded-asset cleanup (delete success, delete failure + retry on redelivery, attempt mismatch = stale event).
- Purchase/confirmation emails implemented with Resend: `features/billing/email.ts` (pure, escapable, unit-tested builder + `sendPurchaseConfirmationEmail` via the configured adapter) and `features/billing/webhook.ts` `recordCompletedPurchase` now resolves the customer email/name + programme title after creating a **verified** purchase, then sends the confirmation. Delivery is best-effort (swallowed + logged so a failure never breaks the webhook ack; Stripe redelivery never duplicates the email thanks to the existing idempotency guard). New tests in `features/billing/email.test.ts` and expanded `features/billing/webhook.test.ts`. Full suite: 64 tests pass.

## Current Work

- Verify admin Mux upload and signed preview playback.
- Verify paying-member video playback.
- Verify public preview playback.
- Live-verify Mux Replace Video / Try Again flow.
- Live-verify the purchase confirmation email end-to-end (real Resend key + Stripe webhook).

## Remaining — Phase 4B

- Add loading, error, and empty states.
- Responsive and accessibility polish.
- Integrate Sentry.
- Update and verify README.

## Future

- Manual admin walkthrough verification.

## Known Issues

- Preview and production currently share the same Neon database.
- Member/public Mux playback still needs live verification.
- Mux Replace Video flow still needs live verification.
- Purchase confirmation email not yet live-verified end-to-end.
- Sentry is not integrated.
- No custom admin dashboard welcome view (intentional).

## Constraints

- Authentication must remain server-side; never trust client state.
- Signup must force `role: "customer"`.
- **All Mux assets are always created `signed`** — never create `public` playback policies; `isPreview` is a playback-time entitlement decision only.
- All email flows must use the configured Resend adapter.
- `Purchases` records are runtime-created **only** via the verified Stripe webhook (billing feature): the collection's `create` access is disabled and the handler uses `overrideAccess`.
- The seed script refuses to run under `NODE_ENV=production` (destructive demo reset).
- The seed script directly inserts one `Purchases` record as a **deliberately-flagged demo-only exception** to the "purchases only via webhook" invariant, so the demo customer's dashboard shows a purchased programme without a real checkout.
