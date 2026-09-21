# Progress

## Current Phase

**Phase 4B — Infrastructure & Polish**

## Completed

- Project foundation: CI/CD, Husky/lint-staged, Memory Bank established.
- CMS: Payload core model, Page builder, Globals, Nutrition Guides, Enquiries.
- Auth: roles, dashboard protection, login/signup forms with client-side Zod validation.
- Billing: Stripe checkout/webhook with cents (minor-unit) pricing end-to-end — CMS, seed, checkout, webhook, email, and display share `lib/currency.ts`; live-verified via test purchase. Purchase entitlements, purchase confirmation email via Resend.
- Frontend base: responsive design, dark mode, SEO, shadcn/ui, Payload admin design system.
- KORE branding: theme-aware brand marks across site and admin.
- Video: Mux upload, webhook, signed playback, entitlements, admin preview, and replace flow — live-verified end-to-end against real assets. (Purchase-gated hosted video only — see Backlog for the coach's own public YouTube video.)
- Infra: canonical CMS routing, dev/prod database separation, CI and env config synchronized.
- Production deploy pipeline: `deploy.yml` on push to main — migrate prod DB first, then prebuilt Vercel deploy (`needs` chained); `vercel.json` disables main auto-deploy.
- Seed data: periodised programmes, 28-movement exercise library, 10 FAQs, multi-customer purchases and mid-programme progress; videos and images attach by reference from cached ids (`seed:videos`, purpose-named slots in `data/media.ts`) — placeholder image generation removed; testimonial images are randomuser.me URLs (new optional `imageUrl` field; types + migration generated, CI applies).
- Server Actions configured with allowed origins and body size limit.
- Homepage marketing sections built as CMS blocks, admin-driven, matching reference Kore designs: hero (animated stat + trust row), programme grid (category filter), CTA banner, FAQ accordion, testimonial grid, nutrition editorial.
- Shared `Eyebrow`/`SectionHeading` components extracted from repeated block patterns; `accentWord` block field replaces the old `AccentHeading` component across all section headings.
- Workspace skills relocated to `.cline/skills`.
- Loading/error/empty state audit: route-level `loading.tsx` skeletons, a shared `(app)/error.tsx` boundary, and a global branded `not-found.tsx`.
- Sentry integrated (client/server/edge, `instrumentation.ts`, error boundaries), gated on `SENTRY_ENABLED`/DSN so local dev and CI send nothing.
- README replaced with a concise project front door linking to `memory-bank/` for detail.
- Progress tracking: new `programme-progress` collection (isSelf access, one record per customer + programme, derived current state) with a single server-action write path re-verifying entitlement; types + migration generated (CI applies).
- Member program experience: Udemy-style overview + workout learning pages (Mux video, exercises with sets/reps/rest, mark complete, prev/next nav), desktop curriculum sidebar, mobile contents drawer, resume/continue CTA, per-programme progress on dashboard My Programmes cards.
- YouTube embeds: `youtube-videos` collection (paste any URL format; ID extracted + title/author/thumbnail auto-fetched from public oEmbed at save-time, no API key) + homepage `youtubeGrid` block with click-to-load youtube-nocookie facade; seeded with verified public fitness videos.

- Demo mode (`DEMO_MODE`): complete read-only revamp with Payload lockdown, server-only flag, and proper demo deployment requirements.
- Free programmes: price-0 programmes are member-accessible end to end (overview, workouts, Mux video, mark-complete, dashboard list) via a single `hasProgrammeEntitlement` rule; the sales-page CTA no longer 404s.
- Outcomes and Marquee CMS blocks migrated from the reference app (configs, renderers, migration, seed); marquee includes reduced-motion fallback and keyboard pause control.
- Responsive and accessibility polish pass complete: motion-reduce on Reveal/marquee, semantic headings, sr-only labels; lint and test suite green.

## Remaining — Phase 4B

- None. Phase 4B complete.

## Backlog (beyond Phase 4B)

- None.

## Future

- Manual admin walkthrough verification.

## Known Issues

- Purchase confirmation email not yet live-verified end-to-end — requires a real Resend key and a live Stripe webhook invocation to confirm; not blocked on further code changes.
- No custom admin dashboard welcome view (intentional).
