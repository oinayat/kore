# Active Context

## Current Focus

**Phase 4B — Infrastructure & Polish.**

Homepage marketing sections (hero + programme section) and supporting reusable UI primitives have been implemented. The loading/error/empty state audit is complete (route-level skeletons, shared error boundary, branded 404 added). Remaining Phase 4B work is responsive/accessibility polish, Sentry integration, and README replacement.

## Next Steps

- Integrate Sentry.
- Complete responsive/accessibility polish and replace the default README with project documentation.

## Active Issues

- Sentry is configured only through environment stubs; integration is not implemented.
- Purchase confirmation email is implemented but not yet live-verified end-to-end (requires a real Resend key + Stripe webhook invocation).
- README is still the default `create-next-app` template; needs replacing with project documentation.
- `programme-presentation.ts` enrichment (category/level/tags) is keyed by programme slug as a presentation-layer concern for the marketing section (kept separate from CMS content until richer CMS fields are added).
