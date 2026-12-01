# Kore

**A single coach's online business, in one place.**

Built for independent coaches and trainers who sell programmes online.

[▶ Watch the demo video](docs/demo/Kore-demo.mp4) · [Live demo](https://demo-kore.vercel.app) · [Take the tour](#tour-the-product)

![The Kore homepage](docs/images/hero.webp)

Kore replaces the usual pile of disconnected tools (a website, a payment form, a video host, an enquiries inbox) with one site the coach runs themselves. It is part portfolio, part shop, part members area: visitors read about the coach, customers buy a programme, and paying members train from a private dashboard with video.

Day-to-day changes need no developer. Pages, programmes, prices, photos, videos, navigation and footer are all edited in a plain admin panel at `/admin`.

**Try it:** open the live demo, go to the login page and click **Log in as Customer** to see the member experience, or **Log in as Admin** to look around the coach's admin panel.

> **The live demo is read-only.** You can browse everything, but saving, publishing, uploads, purchases, sign-ups and form submissions are switched off, so nothing you click can break it. The editing flow is shown in the demo video.

## What you get

**Sell your programmes**

- A sales page for each programme: price, description, and a preview of the curriculum (phase and day titles only, the rest stays locked)
- Stripe checkout for one-off payments. Access is granted automatically once Stripe confirms the payment
- Free programmes, available to any signed-in member
- A confirmation email to the customer after purchase

**Deliver the training**

- Purchase-gated video for each workout, streamed securely so only members with access can watch
- Optional free-preview workouts that anyone can watch
- A members area with each customer's programmes, progress, and where to pick up next
- Each workout lists its exercises with sets, reps, rest time, technique notes and images
- Nutrition guides as free public content

**Look like a real business**

- Pages built from 14 ready-made sections: hero, programme grid, testimonials, FAQ, nutrition, outcomes, call-to-action, contact form and more
- Your own header navigation, footer, and social links
- Your own YouTube videos, shown on any page
- Preview a page before anyone else sees it, then publish when you're happy

**Stay on top of enquiries**

- A contact form that saves every message to an Enquiries inbox in the admin
- Visitors can say which programme they're interested in
- Mark each enquiry as New, Contacted or Closed

## Tour the product

This is the path to walk through when evaluating Kore, and the same path the demo video follows.

### Demo accounts

Password `Password123!` for all three. On the demo site, the login page also has one-click buttons for each.

| Role     | Email             | What you see                                    |
| -------- | ----------------- | ----------------------------------------------- |
| Customer | `sam@kore.demo`   | A member with purchased programmes and progress |
| Coach    | `coach@kore.demo` | The admin panel, content management             |
| Admin    | `admin@kore.demo` | Full admin access, including user roles         |

### 1. The public site, as a visitor

| Page                                                         | What to point at                                                                                                    |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `/`                                                          | The homepage, built from sections: hero, programmes, outcomes, testimonials, nutrition, videos, FAQ, call to action |
| `/programmes`                                                | The catalogue, with category filters                                                                                |
| `/programmes/12-week-strength-builder`                       | A sales page: what's included, a locked curriculum preview, price, and the purchase button                          |
| `/nutrition` and a guide                                     | Free nutrition content                                                                                              |
| `/about`, `/contact`, `/terms-of-service`, `/privacy-policy` | Real, editable pages. The contact page has the enquiry form                                                         |

On the read-only demo the purchase button does nothing. On a live deployment it opens Stripe checkout (test card `4242 4242 4242 4242` in test mode).

### 2. The customer's members area

Log in as the demo customer.

| Screen       | What to point at                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------- |
| `/dashboard` | Their programmes, with progress for each. Free programmes appear here automatically                             |
| A programme  | The curriculum by phase and day, with a Resume / Start button                                                   |
| A workout    | The coaching video, the day's exercises with sets and reps, and **Mark complete**, which moves the progress bar |

On the read-only demo, Mark complete shows a "not saved" message.

### 3. The coach's admin panel

Go to `/admin` and log in as the coach or admin. Everything is in the left-hand menu:

![The Kore admin panel, showing grouped navigation and block-based content editing](docs/images/admin-panel.webp)

| Menu group          | What the coach manages                                                       |
| ------------------- | ---------------------------------------------------------------------------- |
| **Collections**     | Users and Media (photo uploads)                                              |
| **Content**         | Pages, Testimonials, FAQs, Nutrition Guides, YouTube Videos                  |
| **Fitness Content** | Programmes (price, description, phases, days, workouts, video) and Exercises |
| **Commerce**        | Purchases, Programme Progresses, and the Enquiries inbox                     |
| **Site Settings**   | Site Settings (social links), Header navigation, Footer                      |

Two things worth seeing:

- **Live Preview.** Open a page and use _Preview_ or _Live Preview_. Your changes appear in a framed view of the real page without being published. Changes are autosaved and the preview updates a moment after you pause typing, rather than on every keystroke.
- **Draft and publish.** A page stays private until you publish it. The public site only ever shows published content.

### 4. Two kinds of video

Kore handles video two ways, for two different jobs.

- **Workout videos (private).** Inside a programme, each workout has its own video field. The coach uploads straight from the admin, sees the encoding status, and can replace the video at any time. The old video keeps working until the new one is ready. Only members with access can play these, even with a direct link.
- **YouTube videos (public).** Paste a YouTube link into _YouTube Videos_ and show the video on any page. The page loads only a thumbnail until a visitor presses play, so it stays fast.

## Good to know

- The programme price field is in cents: enter `14900` for $149. Prices are in US dollars.
- A programme's category, level, tags and tagline are not yet editable in the admin. See the backlog in [`memory-bank/progress.md`](./memory-bank/progress.md).
- Enquiries are not emailed to the coach. They appear in the admin's Enquiries inbox.
- Customers have no purchase history page. They receive a confirmation email after buying.
- Colours and theme are set in code, not in the admin. A logo can be uploaded in Site Settings, but it isn't displayed — the header and footer use a fixed wordmark.

## For developers

**Stack:** Next.js 16 (App Router) · React 19 · Payload CMS 3.86 + PostgreSQL (Neon) · Tailwind CSS v4 + shadcn/ui · Stripe · Mux · Resend · S3-compatible storage (Supabase dev / R2 prod) · Sentry · Vitest. Package manager: `pnpm` only.

### Run it locally

Requires Node 22+, pnpm, and a PostgreSQL database.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm seed:videos             # one-off: provision demo workout videos in Mux (idempotent)
pnpm seed                    # populate demo content + accounts (never uploads to Mux)
pnpm dev                     # http://localhost:3000, admin at /admin
```

<details>
<summary><strong>Environment variables</strong></summary>

| Group   | Keys                                                                                                                                |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Payload | `PAYLOAD_SECRET`, `DATABASE_URL`, `DATABASE_URL_MIGRATE` (deploys/migrations only), `DEMO_MODE`, `PAYLOAD_DB_PUSH` (local dev only) |
| Preview | `PREVIEW_SECRET` (Draft Preview / Live Preview; unset disables it)                                                                  |
| Stripe  | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`                                                  |
| Media   | `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_ENDPOINT`, `S3_REGION`, `S3_FORCE_PATH_STYLE`                          |
| Email   | `RESEND_API_KEY`, `EMAIL_FROM_ADDRESS`                                                                                              |
| Mux     | `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET`                           |
| Sentry  | `SENTRY_AUTH_TOKEN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ENABLED`                                                                     |
| Site    | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_DEMO_MODE` (cosmetic demo banner and one-click login buttons only)                             |

</details>

### Demo mode

Set `DEMO_MODE=true` (server-side enforcement) and `NEXT_PUBLIC_DEMO_MODE=true` (banners and one-click login buttons) for a read-only deployment. The demo plugin blocks create, update and delete across all collections and globals; reads, login and Live Preview still work. Server Actions return a friendly "not saved" message instead of throwing, and checkout redirects back without creating a Stripe session. `NEXT_PUBLIC_DEMO_MODE` is inlined at build time, so changing it needs a rebuild.

Never run a deployment with `DEMO_MODE` off while `NEXT_PUBLIC_DEMO_MODE` is still on: the one-click buttons would give any visitor a working admin login.

Database role setup and credentials: see [`memory-bank/techContext.md`](./memory-bank/techContext.md).

### Commands

```bash
pnpm dev                # dev server
pnpm build / start      # production build / serve
pnpm lint / lint:fix
pnpm test               # Vitest single run (watch: pnpm test:watch)
pnpm exec tsc --noEmit  # type check (same command CI runs)
pnpm seed               # seed demo content (reads .env.local; never uploads to Mux)
pnpm seed:videos        # one-off: provision demo workout videos in Mux (idempotent)
```

`pnpm seed:videos` reads `.env.local` and needs only `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET`. It talks to the Mux API directly (no database, S3, Stripe, or Resend, and no `MUX_SIGNING_*` / `MUX_WEBHOOK_SECRET`). It uploads the local MP4s in `scripts/seed/assets/`, waits for encode, and caches the ids back into `scripts/seed/data/videos.ts`; re-runs reuse existing assets. Refuses to run when `NODE_ENV=production`.

After any Payload schema change (never hand-edit `payload-types.ts`, `migrations/**`, or `app/(payload)/admin/importMap.js`):

```bash
pnpm generate:types
pnpm migrate:create
pnpm migrate
```

### Integrations

Webhook handlers are idempotent; entitlements and processing state are decided server-side only.

| Route                      | Purpose                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------- |
| `POST /api/stripe/webhook` | Stripe `checkout.session.completed` → purchase record, entitlement, confirmation email |
| `POST /api/mux/webhook`    | Mux asset state machine (safe upload + replace flow)                                   |
| `GET /api/mux/playback`    | Signed playback token after a server-side entitlement check                            |
| `POST /api/mux/upload`     | Mux direct uploads (staff only; admin video field)                                     |

Forward webhooks locally with the Stripe and Mux CLIs. The confirmation email (Resend) and Sentry are inert without real credentials; keep `SENTRY_ENABLED=false` in dev and CI.

### Live Preview

Set `PREVIEW_SECRET` (any random string) to enable the admin **Preview** and **Live Preview** for Pages; unset disables it. Opening a preview loads `/api/preview`, which verifies the secret, requires an admin or coach session, enables draft mode, and redirects to the real page.

Preview is server-side by design: it updates when the document is saved, autosaved or published, not on every keystroke. This is Payload's recommended App Router approach. Responsiveness comes from autosave (`versions.drafts.autosave.interval`, 375ms on Pages). Draft mode is per browser session: the public site shows drafts in that browser until you close it or visit `/api/exit-preview` (the on-page banner links there). Only the page's own draft is previewed; programmes, FAQs, testimonials and globals stay published-only.

### Project layout

| Path             | What it holds                                                                |
| ---------------- | ---------------------------------------------------------------------------- |
| `app/(app)/`     | Public pages, members area, loading/error states                             |
| `app/api/`       | Thin handlers: Stripe + Mux webhooks, playback tokens, uploads, preview      |
| `app/(payload)/` | Payload admin + REST/GraphQL mount                                           |
| `cms/`           | Payload config: `collections/`, `globals/`, `blocks/`, `access/`, `plugins/` |
| `features/`      | Domain logic: billing, video, youtube, pages, programmes, enquiries          |
| `components/`    | Shared components; `components/ui/` = primitives                             |
| `lib/`           | `auth/`, `demo/`, plus `mux/` and `stripe/` server-only SDK singletons       |
| `scripts/`       | Seed entrypoint; data in `scripts/seed/data/`                                |
| `migrations/`    | Generated, never hand-edit                                                   |
| `memory-bank/`   | Project documentation                                                        |

A block is two halves keyed by the same `blockType`: config in `cms/blocks/`, renderer in `features/pages/components/blocks/`. Business logic lives in `features/` and Server Actions, never in CMS config or components. Public reads go through the shared `publicRead` access helper, and every public query states its published-only filter explicitly. Full placement rules: `.clinerules/00-architecture.md`.

### CI and docs

GitHub Actions runs lint, type-check, tests, and a production build against PostgreSQL 16. Tests are co-located `*.test.ts` files run by Vitest in Node.

Living project documentation is in [`memory-bank/`](./memory-bank): project brief, product context, system patterns (including intentional behaviours), tech context, active context, and progress (including the backlog).
