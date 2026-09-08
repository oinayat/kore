# Active Context

## Current Focus

**Phase 4B — Infrastructure & Polish.**

Homepage marketing sections (hero + programme section) and supporting reusable UI primitives have been implemented. The remaining Phase 4B work is loading/error/empty states, responsive/accessibility polish, Sentry integration, and README replacement.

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
- Server Action origins (`localhost:3000`, `127.0.0.1:3000`) and body size limit (`2mb`) configured in `next.config.ts`.
- Brand marks made theme-aware across site and admin (unified next-themes + Payload theme variables; adaptive tone via `--color-foreground`).
- Login/signup forms wired through React Hook Form's submit handler so Zod validation runs client-side before invoking the Server Action.
- Homepage hero enhanced with a reusable animated `Stat` count-up component and a trust row (avatar group + star `Rating`).
- Homepage programme section implemented: new `features/programmes/` feature area with `programme-presentation.ts`, `ProgrammeCard`, `ProgrammeGridClient` (category filter + empty state), and an admin-managed `accentWord` heading highlight. Aligned with semantic color tokens and real seed assets.

## Next Steps

- Add remaining loading, error, and empty states.
- Integrate Sentry.
- Complete responsive/accessibility polish and replace the default README with project documentation.

## Active Issues

- Sentry is configured only through environment stubs; integration is not implemented.
- Purchase confirmation email is implemented but not yet live-verified end-to-end (requires a real Resend key + Stripe webhook invocation).
- README is still the default `create-next-app` template; needs replacing with project documentation.
- `programme-presentation.ts` enrichment (category/level/tags) is keyed by programme slug as a presentation-layer concern for the marketing section (kept separate from CMS content until richer CMS fields are added).
