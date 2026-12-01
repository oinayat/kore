# System Patterns

## Architecture

- Next.js App Router with Server Components by default.
- Client Components only when browser interactivity or client state is required.
- Business logic belongs in Server Actions, API routes, or domain/service layers.
- Keep UI, shared components, and domain features separated.

## Data

- Payload CMS is the application data layer.
- Programme content is self-contained: Programme → phases → days → workout.
- All monetary values (`Programmes.price`, `Purchases.amount`) are stored in **minor units (US cents)** — the same unit Stripe charges in, so `unit_amount`/`amount_total` pass through unconverted; format only at the display edge via `lib/currency.ts`.
- Access control is enforced server-side through centralized access rules.
- Never trust client-side authorization or entitlement state.

## CMS

- Reusable page content uses blocks rendered through CmsPage.
- Globals are used for site-wide configuration/navigation.
- Public content collections use the shared `publicRead` access helper (in `cms/access/`): the public sees only docs with `_status: "published"`, staff see everything. Reuse this helper rather than reimplementing per-collection.
- Local API calls that serve public traffic must read published explicitly: `draft: false` (main table, which Payload keeps at the last published state) plus an explicit `_status: { equals: "published" }` filter. The Local API bypasses access control by default (`overrideAccess: true`), so `publicRead` cannot be relied on. This applies to member surfaces too, not only the public site.
- Never read with `draft: true` on a public path: `queryDrafts` matches the _latest_ version, so a page with newer drafts saved returns nothing (`draft: true` + published filter) or the draft itself (no filter).
- Draft reads are staff-only: video preview (`features/video/lib/playback.ts`) and Live Preview (below).
- CMS-driven public routes declare `export const dynamic = "force-dynamic"` for immediate publish visibility; Next 16 Cache Components not enabled. Caching deliberately avoided — freshness prioritized over per-request CPU economy on Vercel Fluid compute.
- Header and Footer nav links resolve through one shared `resolveNavLinks` helper; unresolvable targets are dropped, never rendered as `#`.
- Nav globals read at `depth: 1`, so their page relationships arrive expanded; the bare-id branch covers pages with no published row.
- Avoid creating separate collections when content belongs naturally inside its parent document.
- Block configs and the `RenderBlocks` switch stay in lockstep: the switch default is `never`-typed and `render-blocks.test.ts` enforces the same parity in CI. The dispatcher itself maps `blockType` to a renderer and never queries Payload; a block needing CMS data inside a client component splits into a server renderer plus a client half.
- Marketing and legal copy (about, terms, privacy) is ordinary block content — `richText`/`pageHeader` — not code. Seed it via `scripts/seed/lib/rich-text.ts`, whose `heading()`/`bulletList()`/`richTextDoc()` build the Lexical node shapes long-form pages need; keep the voice single-coach.

## Live Preview

- Server-side Live Preview (Payload's recommended RSC path): `Pages.admin.preview` + `admin.livePreview.url` build the button URL via `features/pages/lib/preview.ts` → `/api/preview`.
- `app/api/preview` is the only place Next draft mode is enabled and is the security boundary: verifies `PREVIEW_SECRET`, requires an admin/coach user, then `draftMode().enable()` + redirects. `app/api/exit-preview` disables it.
- `features/pages/components/cms-page.tsx` reads drafts only when `draftMode().isEnabled` AND the user is staff; the public path keeps `draft: false` + explicit `_status: "published"`.
- `<RefreshRouteOnSave>` (client) calls `router.refresh()` on each autosave; `DraftPreviewBanner` shows preview state with an Exit link to `/api/exit-preview` — both render only in preview.
- Nested block data (programmes, FAQs, testimonials, globals) stays published-only in preview — only the page document's own draft is previewed.
- Responsiveness comes from autosave — `Pages` uses `versions.drafts.autosave.interval: 375` (Payload's documented example) — not from per-keystroke refresh.
- Guardrail: if `use cache`/Cache Components are ever enabled, draft mode must stay outside any cache scope.

## Authentication

- Roles are admin, coach, and customer.
- admin has full access; coach manages content; customer accesses permitted own data.
- Signup always creates customers.
- Purchase access comes from verified purchase records.
- Entitlement is centralized in `features/billing/access.ts`: open programmes (`price <= 0`) are available to any authenticated member without a purchase (`hasProgrammeEntitlement`); paid programmes require a completed `Purchases` record (`hasProgrammeAccess`).

## State & Forms

- No query client (TanStack Query is not in use): server data is read in Server Components; client state stays local React state.
- The only product-side browser fetch is the signed Mux playback token (`features/video/lib/client.ts`).
- React Hook Form + Zod for forms.
- Server Actions for mutations where appropriate.

## Media & Video

- Public media uses the media collection and S3-compatible storage.
- Private workout video is Mux-only.
- Kore owns authentication/entitlement; Mux owns video delivery.
- The Mux SDK client is created lazily by `getMux()` (`lib/mux/client.ts`) and cached — never at module scope. Importing the module must not throw, because `next build` loads route modules without runtime env vars; credential validation therefore runs on first use.
- Video playback always requires a server-generated signed Mux token.
- Mux webhooks are the source of truth for video processing state.
- Webhook handlers must be idempotent.
- Mux Player is themed in `app/(app)/styles/mux-player.css` by mapping Media Chrome's `--media-*` **colour/typography** variables to Kore's design tokens (no hardcoded hex, no per-instance props) — so it follows light/dark automatically. The file is imported by both `globals.css` and the admin's `custom.scss`.
- Mux Player theming must not override layout/structure (`::part(control-bar)`, range/thumb sizing): the control bar is always in the DOM, so a scrim painted there renders as an overlay even when controls are hidden. Colours only.

## Progress Tracking

- The `programme-progress` collection stores one record per customer + programme: an ordered jsonb array of completed workout day IDs.
- "Current" is never stored — it derives from the first incomplete workout in programme sequence, so content reordering cannot desync state.
- Access uses `isSelf`: customers read/update only their own record; staff see all; `create` is staff-only.
- Customer writes go exclusively through the `completeWorkoutAction` Server Action, which re-verifies authentication and purchase entitlement server-side before mutating.
- Completed IDs are normalized against the live programme structure before use — stale IDs from removed workouts cannot inflate progress.

## Components

- `ui/` → reusable primitives.
- `components/` → shared application components.
- `features/` → domain-specific functionality.
- Follow existing patterns before introducing new abstractions.

## Presentation Layer Pattern

- Marketing sections stay manageable through dedicated presentation mapper modules (e.g. `features/programmes/lib/programme-presentation.ts`) that convert CMS docs into display-only card/detail shapes.
- Where CMS content lacks fields needed purely for presentation (e.g. marketing category/level/tags), enrichment lives in the presentation layer keyed by document slug — kept separate from CMS/content fields and clearly marked as a presentation-layer concern to be replaced once richer CMS fields exist.
- Client-interactive variants of markup (e.g. `ProgrammeGridClient`) separate client-only state (filter selection) from the Server-Rendered block it composes.

## Homepage Marketing Sections

- Built as CmsPage blocks consumed via `render-blocks.tsx`; content stays admin-managed while presentation logic lives in `features/`.
- Sections compose reusable, colour-token-driven primitives from `components/ui/` (Stat, Rating, Avatar cluster, Trust, ArrowButtonLink) — no custom styling per section.
- Heading accent words come from the optional `accentWord` block field (rendered in `text-primary`), not a shared word-split component.
- `hero` is the homepage-only landing hero (stats, trust bar, background grid); interior/content pages use the `pageHeader` block instead — never the reverse.

## Interior Page Headers

- One intro treatment, shared by CMS pages and code-driven routes: `components/page-intro.tsx` (breadcrumb → label → display heading → lead), `components/ui/breadcrumb.tsx` (presentation-only trail), `components/page-atmosphere.tsx` (top-band brand glow).
- Page intros are left-aligned in the landing `Hero`'s display language and are never centered. Alignment is the component's default, not a per-call-site override.
- `size="compact"` is the one step down, for an intro that shares its row with other content (the programme sales page).
- Intro labels use the Hero's pill (`Eyebrow variant="pill"`), not the leading-rule `eyebrow` utility reserved for section headings.
- Loading skeletons mirror their page's intro scale and alignment, so navigation does not shift layout.
- Presentation components used by more than one feature live in `components/`; `components/ui/` stays primitives-only.

## Page Bands

- Every band renders inside `Section` (`components/ui/section.tsx`), which owns the content width and the vertical rhythm — blocks never restate `container mx-auto px-*` themselves.
- Band chrome goes through `className`; band-level decorative layers (glows, background grids) go through `decoration`, which renders outside the width wrapper so `inset-0` measures against the band, not the content column.
- A block that needs a narrower reading column caps its own child, never the section width.
- Marquees are intentionally full-bleed and do not use `Section`.
- Long-form CMS copy is styled by `components/prose.tsx` using Tailwind child variants; never by a `@utility prose` block in `globals.css`. Theming is token-only.
- Marketing bands are built from the shared primitives (`Section`, `SectionHeading`, `Reveal`, `Field`/`Input`/`Textarea`); hand-rolled headings or copied input class strings are drift.

## Brand & Theming

- Theming variables in `app/(app)/styles/base.css` support **both** next-themes and Payload theme selectors.
- Brand marks derive their tone from `--color-foreground` so wordmark/symbol stay adaptive across light/dark without per-context overrides.
- `ImageResponse`-based static icon assets cannot resolve DOM/CSS custom properties and remain static/theme-agnostic.

## Forms & Validation

- Login/signup forms run Zod validation **client-side** (React Hook Form submit handler) before invoking the Server Action; server-side validation and form-level errors remain intact.
- Optional form fields stay optional end-to-end: a hidden or unselected control reaches the schema as `undefined`, never `""`.

## Demo Mode

- Demo mode (`DEMO_MODE`) is a dedicated read-only deployment enforced in four independent layers.
- Layer 1: `demoMode` Payload plugin — `beforeOperation` hooks throw on writes across Admin Panel, REST, GraphQL, and the Local API (which bypasses access control).
- Layer 2: mutating Server Actions route writes through the `mutation()` wrapper (`lib/demo/action.ts`); a convention test enforces this in CI.
- Layer 3: mutating route handlers guard on `DEMO_MODE` from `lib/demo/flag.ts` (`server-only`).
- Layer 4: demo DB role is read-only in Postgres; migrations use a separate privileged `DATABASE_URL_MIGRATE`.
- `DEMO_MODE` (server-only) and `NEXT_PUBLIC_DEMO_MODE` (cosmetic banners/UI only) are deliberately separate — never enforce on the public flag.
- No `proxy.ts` write guard: the proxy is an optimistic edge check, not an authorization layer.
- Seed forces `DEMO_MODE=false` so the throwaway demo DB can be written.
- Both flags are read at runtime; `NEXT_PUBLIC_DEMO_MODE` is inlined into client bundles, so changing it requires a rebuild.

## Intentional behaviours (not bugs)

Deliberate decisions that read like defects. Do not "fix" one without an explicit decision.

- Free programmes (`price <= 0`) are listed for every signed-in customer on the dashboard — `getAccessibleProgrammes` merges purchases with open programmes, because a free programme is entitled without a purchase record.
- Staff (admin/coach) can play draft/unpublished workout videos — the coach must be able to verify a replacement before publishing it.
- Draft saves write version rows; only publishing writes the main table, so an unpublished draft never changes what the public sees.
- Live Preview still works in demo mode — `/api/preview` carries no demo check, and nothing can be saved there anyway.
- Opening a programme creates its `programme-progress` row on first view (`getOrCreateProgressIds`), so the record exists before the first completion write.
- `/home` redirects to `/`, keeping one canonical homepage URL.
- Unauthorised programme access returns 404, not 403 — an unentitled visitor must not learn the programme exists.
- Workout completion is one-way; there is no "mark incomplete".
- Live Preview updates after a pause rather than per keystroke — the server-side path trades immediacy for the draft-mode security boundary in `app/api/preview`.

## Rules

- Keep responsibilities separated.
- Prefer simple, existing patterns over new abstractions.
- Enforce security server-side.
- Keep external-service details behind their integration/domain boundaries.
- Do not modify generated files manually.
