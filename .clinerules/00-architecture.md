---
description: "File placement table, conventions, and architecture rules"
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
  - "app/**"
  - "cms/**"
  - "components/**"
  - "features/**"
  - "lib/**"
  - "memory-bank/**"
  - "!node_modules/**"
---

# Where Files Go

## Placement Table

Every folder below exists in this repo. Put the listed file types here, nothing else.

| Folder                                      | Goes here                                               | Real examples                                                                             |
| ------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `app/(app)/`                                | Public site pages, per-route `page.tsx`/`layout.tsx`    | `page.tsx`, `programmes/[slug]/page.tsx`, `dashboard/page.tsx`, `layout.tsx`              |
| `app/(app)/styles/`                         | Application CSS only                                    | `base.css` (tokens), `globals.css` (imports)                                              |
| `app/(payload)/`                            | Payload admin + API mount files                         | `admin/[[...segments]]/page.tsx`, `api/[...slug]/route.ts`, `custom.scss`, `importMap.js` |
| `app/api/`                                  | External-facing route handlers                          | `mux/playback/route.ts`, `mux/webhook/route.ts`, `stripe/webhook/route.ts`                |
| `app/` (root)                               | Next.js required files only                             | `icon.tsx`, `apple-icon.tsx`                                                              |
| `cms/collections/`                          | Payload collection configs (`*.ts`)                     | `Programmes.ts`, `Purchases.ts`, `Users.ts`, `Media.ts`                                   |
| `cms/blocks/`                               | Payload block configs (`*.ts`), one file per block      | `Hero.ts`, `ProgrammeGrid.ts`                                                             |
| `cms/blocks/fields/`                        | Shared block field fragments                            | `link.ts`, `nav-link-fields.ts`                                                           |
| `cms/blocks/index.ts`                       | Block registry (array fed to `Pages.layout`)            | `blocks: Block[]`                                                                         |
| `cms/globals/`                              | Payload Globals configs                                 | `Header.ts`, `Footer.ts`, `SiteSettings.ts`                                               |
| `cms/access/`                               | Access-control helpers                                  | `index.ts` (`publicRead`)                                                                 |
| `cms/admin/components/`                     | Payload admin React components                          | `Logo.tsx`, `Icon.tsx`, `video-field.tsx`                                                 |
| `components/`                               | Shared product components (multi-feature)               | `trust.tsx`, `reveal.tsx`, `mode-toggle.tsx`                                              |
| `components/ui/`                            | shadcn/ui primitives, no business logic                 | `button.tsx`, `input.tsx`, `avatar.tsx`, `stat.tsx`, `rating.tsx`                         |
| `components/auth/`, `components/brand/`     | Shared component families                               | `auth/login-form.tsx`, `brand/marks.tsx`                                                  |
| `features/<f>/components/`                  | Components for one feature only                         | `billing/components/checkout-form.tsx`                                                    |
| `features/<f>/lib/`                         | Feature logic/presentation mappers                      | `pages/lib/pages.ts`, `programmes/lib/programme-presentation.ts`                          |
| `features/<f>/hooks/`                       | Feature React hooks                                     | `video/hooks/use-playback-token.ts`                                                       |
| `features/<f>/` (root `.ts`)                | Server Actions, webhooks, clients, schemas, types       | `billing/actions.ts`, `billing/webhook.ts`, `enquiries/schemas.ts`, `billing/types.ts`    |
| `features/pages/components/blocks/`         | Block renderers, dispatched by blockType                | `hero.tsx`, `programme-grid.tsx`; `render-blocks.tsx` (switch)                            |
| `features/pages/components/`                | Site chrome (header/footer/nav) + hero parts            | `site-header.tsx`, `mobile-nav.tsx`, `hero/hero-stats.tsx`                                |
| `lib/auth/`                                 | Cross-feature auth (session, schemas)                   | `session.ts`, `schemas.ts`, `actions.ts`                                                  |
| `lib/mux/`, `lib/stripe/`                   | **Server-only** SDK singletons (`import "server-only"`) | `mux/client.ts`, `mux/asset.ts`, `stripe/client.ts`                                       |
| `lib/` (root)                               | Shared infra utilities                                  | `kv-lock.ts`, `utils.ts`                                                                  |
| `scripts/seed.ts`                           | Seed entrypoint                                         | `scripts/seed.ts`                                                                         |
| `scripts/seed/data/`                        | Seed content data (`*.ts`)                              | `programmes.ts`, `users.ts`, `faqs.ts`                                                    |
| `scripts/seed/lib/`, `scripts/seed/assets/` | Seed helpers, seed images                               | `lib/media.ts`, `assets/hero.jpg`                                                         |
| `migrations/`                               | Generated Payload migrations — never hand-edit          | `20260903_174043.ts`                                                                      |
| `memory-bank/`                              | Project documentation (always current)                  | `progress.md`, `systemPatterns.md`                                                        |
| `payload-types.ts`, `next.config.ts`        | Generated types / root config (generated = don't edit)  | —                                                                                         |

## Never do this / Do this instead

| ❌ Never                                                         | ✅ Do this instead                                                              |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Server-only Mux/Stripe SDK call in a component                   | Keep it in `lib/mux/client.ts` / `lib/stripe/client.ts` (`server-only`)         |
| Browser fetch wrapper in `lib/mux/`                              | Put it in `features/<f>/client.ts` or `features/<f>/lib/client.ts`              |
| Block **config** in `features/` or block **renderer** in `cms/`  | Config → `cms/blocks/X.ts`; renderer → `features/pages/components/blocks/x.tsx` |
| Feature-only component in `components/` or `components/ui/`      | One-feature → `features/<f>/components/`; reusable → `components/ui/`           |
| Hand-editing `payload-types.ts`, `migrations/**`, `importMap.js` | Regenerate (`pnpm generate:types`, `pnpm migrate:create`)                       |
| Route handler logic inside `features/`                           | Thin handler in `app/api/**`, logic in `features/<f>/`                          |
| Business/presentation mapper in a `.tsx` block                   | Move to `features/<f>/lib/*.ts` (e.g. `programme-presentation.ts`)              |

## Feature Folder Template

All new features use the **flat pattern** (files at feature root, like `features/billing/`). Do NOT nest domain files under a `lib/` subfolder.

```
features/<feature>/
  actions.ts          # Server Actions (validate → call logic → return result)
  webhook.ts          # external webhook handler (idempotent)
  email.ts            # email builder + send (Resend adapter)
  access.ts           # server-side access rules (uses overrideAccess)
  client.ts           # browser-safe API fetch wrapper
  schemas.ts          # Zod schemas (shared client+server)
  types.ts            # feature types
  components/         # feature-only components (e.g. checkout-form.tsx)
  *.test.ts           # co-located unit tests
```

Not every file is needed for every feature. But if a file exists, it lives at the feature root — never under a `lib/` subfolder.

> `features/video/` uses legacy `lib/` nesting. Do not replicate that pattern.

## CMS Block Convention

A block is two halves keyed by the same `blockType`:

1. **Config** — `cms/blocks/X.ts` exporting a `Block` (set `slug` + `interfaceName`), then register it in `cms/blocks/index.ts`.
2. **Renderer** — `features/pages/components/blocks/x.tsx`, default-exports a component taking `{ block: XBlock }` and fetches its own data (see `programme-grid.tsx` using `getPublishedProgrammes`).

Wire the new `blockType` into the switch in `features/pages/components/render-blocks.tsx` and add any shared field fragments under `cms/blocks/fields/`. Public reads use `getPayload({ config })` via `features/pages/lib/pages.ts`.

> Payload CMS: No business rules in collection/block config. Logic lives in `features/<f>/`. CMS defines shape, features define behavior.

## Data & State

- Server state: read in Server Components via the Payload Local API. No query client (TanStack Query is not in use), no global state libraries.
- The only product-side browser fetch is the signed Mux playback token (`features/video/lib/client.ts`).
- State hierarchy: local React state → URL params.
- Forms: React Hook Form + Zod. Validation schemas in `features/<f>/schemas.ts`.
- Every user-facing feature must handle: loading, empty, and error states. No blank screens.

## Styling

Use only these semantic tokens (defined in `app/(app)/styles/base.css`) as Tailwind utilities — no hardcoded colors:

`bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`, `bg-popover`, `text-popover-foreground`, `bg-primary`, `text-primary-foreground`, `bg-secondary`, `text-secondary-foreground`, `bg-muted`, `text-muted-foreground`, `bg-accent`, `text-accent-foreground`, `bg-destructive`, `border-border`, `ring-ring`, `bg-input`, `bg-sidebar`, `text-sidebar-foreground`, `chart-1`…`chart-5`, brand: `volt`, `volt-dim`, `volt-bright`, `ink`, `paper`, `surface`, `surface-elevated`.

Fonts: `font-sans`, `font-mono`, `font-heading`. Radius: `rounded-*`.

Custom utilities (from `globals.css`) are used as-is, not redefined: `text-volt-gradient`, `glow-volt`, `glow-card`, `section-y`, `container-kore`, `bg-grain`, `eyebrow`, `volt-dot`, `animate-float`, `animate-marquee`.

> `@layer base` in `globals.css` already applies `border-border outline-ring/50` and `bg-background text-foreground font-sans` globally — don't re-apply these per element.

## Memory Bank

Files in `memory-bank/`: `projectbrief.md`, `productContext.md`, `activeContext.md`, `systemPatterns.md`, `techContext.md`, `progress.md`. Read `activeContext.md` + `progress.md` at session start. Update the relevant file after significant changes.

## When in doubt

If a file doesn't clearly fit any row above, STOP and ask. Do not create a new top-level folder. Do not default to `components/` or `lib/`.
