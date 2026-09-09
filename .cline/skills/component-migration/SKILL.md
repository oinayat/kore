---
name: component-migration
description: Read a reference component from the reference app (simple React + Tailwind, multi-coach product) and recreate its visual language and interaction patterns as a Kore-native implementation — using Kore's actual tech stack versions, theme tokens, UI primitives, server/client boundaries, CMS architecture, and coding conventions. This is a reimplementation, not a copy-paste port.
---

# Component Migration

## Goal

The reference app and Kore share a visual identity but not a codebase. Your job is: understand _what the reference component looks like and how it behaves_, then **rebuild that experience from scratch using Kore's own patterns** — not transplant the reference's markup/tokens/state model wholesale, and not flatten it into whatever generic primitive happens to share a name.

Two failure modes to avoid, in tension with each other:

1. **Losing the design** — swapping in a repo primitive or shared helper that doesn't actually reproduce the reference's distinctive look/behavior (e.g. using the stock multi-open `Accordion` when the reference is a single-open accordion with a rotating icon badge).
2. **Ignoring the repo** — copying the reference's exact class names, raw colors, state management style, or file structure instead of expressing the same design through Kore's tokens, primitives, and architecture.

Every step below exists to keep you between these two failure modes.

## Input

- User provides the source component path in the reference app. Read it in full before doing anything else.
- Check `package.json` for Kore's installed versions (Next.js, React, Tailwind, Payload, etc.) before implementing. Never copy version-sensitive syntax/APIs from the reference without verifying Kore's version supports it. For anything version-sensitive or unfamiliar in Kore's stack, query `grounded-docs` before implementing rather than guessing from training knowledge.

## Product Context

The reference app is a **multi-coach platform** (many coaches, categories, "find your coach"). Kore is a **single-coach platform** (one coach, one brand). When migrating:

- "Find your coach" → "Book a session" / "Start training"
- "Our coaches" / "Meet the team" → remove or replace with single-coach content
- Coach category filters, coach grids, "top coaches" → do NOT migrate. If the reference has a section that only makes sense for multiple coaches, STOP and ask.
- "Join 12,000+ athletes" → keep (social proof works for single coach too)
- Any "coach" in a plural/team sense → adapt to singular or remove

## 1. Read the reference and catalog its design contract

Read the referenced file fully. Before writing any code, write out a short checklist of every **distinctive** visual and interactive detail — not "what it renders" but _how it behaves and looks in a way a generic implementation wouldn't_. This checklist is what you diff your final output against in Step 10 (Verify) — never skip it, even for components that look simple.

Distinctive details include (non-exhaustive):

- Custom icon usage (which icon, and any transform/animation tied to state — rotation, scale, color swap)
- Non-default interaction models (single-open vs multi-open accordion, custom toggle logic, staggered reveal delays)
- Bespoke color/border treatment tied to state (e.g. "open" vs "closed" styling)
- Typography treatments beyond plain text (line breaks inside headings, italics, mixed casing, accent words on their own line)
- Animation/transition specifics (durations, easing, grid-rows tricks, stagger delays like `i * 60`)
- Layout dimensions that differ from Kore defaults (custom `max-w-*`, custom `clamp()` sizes)

Also identify whether it needs data fetching, state, effects, or browser APIs — this determines the server/client split (Step 8).

## 2. Decide placement

From `.clinerules/00-architecture.md`'s placement table:

- CMS block renderer (renders a `Page.layout` block) → `features/pages/components/blocks/x.tsx`
- Shared reusable component (used across features) → `components/` (product) or `components/ui/` (primitive, no business logic)
- Feature-only component (one feature) → `features/<f>/components/x.tsx`
- If it doesn't clearly fit a row, STOP and ask. Never create a new top-level folder.

If it's a CMS block, also read Step 9 now — block work has several interlocking pieces that are easy to do out of order.

## 3. Search for an existing similar pattern before building anything new — mandatory

This is a required search step, not a judgment call to skip when you feel confident. Before writing any new markup for a recurring UI shape (section header, card grid, icon tile, badge, stat block, CTA banner, etc.), search the codebase for something structurally similar that already exists — even if it isn't named anywhere in this skill. A hardcoded list goes stale the moment a new pattern gets extracted; a search doesn't.

- Search `components/ui/`, `components/`, `features/*/components/`, and existing block renderers in `features/pages/components/blocks/` for a component that does the same job, even under a different name than what the reference calls it.
- If one exists: reuse or extend it. Do not rebuild the same shape inline in the new component "just for this migration."
- If a close match exists but doesn't quite fit: extend it (add a prop/variant) rather than forking a near-duplicate next to it.
- If nothing exists and the shape is likely to recur (a section header, a stat card, an icon-tile grid): after building it, extract it into a shared component rather than leaving it inline. Don't wait for a third repetition before noticing the duplication — that's how `Eyebrow`/`SectionHeading` ended up getting extracted only after three separate blocks had already rebuilt the same "eyebrow + Reveal + heading" markup from scratch.

Known reusable patterns as of this skill's last update (check these first, but the search above is what catches anything added since):

- `components/ui/eyebrow.tsx` — `Eyebrow` (with a `compact` variant) for the small uppercase label above a heading.
- `features/pages/components/section-heading.tsx` — `SectionHeading`, combining `Reveal` + `Eyebrow` + a styled `h2`. Use this for any "eyebrow + heading" section intro instead of hand-assembling the three pieces again.
- `components/reveal.tsx` — `Reveal` scroll-in animation.
- `components/ui/stat.tsx` — `Stat` animated count-up.
- `components/ui/arrow-button-link.tsx` — `ArrowButtonLink` CTA-with-arrow.
- `components/trust.tsx` — `Trust` avatar group + rating row.
- `lib/accent-word.tsx` — `accentWord` inline accent-highlight helper.
- `components/brand/marks.tsx` — Kore brand marks/icon system.

Treat this list as a starting point, not a substitute for actually searching — it will go stale.

## 4. Reproduce the design using Kore's tokens — exact mapping table

Kore's brand and semantic tokens live in `app/(app)/styles/base.css`. The mappings below are **verified against the actual oklch values**, not guessed from names — use them as ground truth rather than re-deriving from scratch each time.

### Brand → semantic identity

- `--primary` **is** `--volt` (identical oklch value, both themes). Reference `text-volt` / `border-volt` / `bg-volt` in the app body → `text-primary` / `border-primary` / `bg-primary`. This is an exact match, not an approximation.
- Reserve literal `volt`/`volt-dim`/`volt-bright` classes for `components/brand/` and `site-header.tsx` only, per existing convention — everywhere else in a migrated component, use `primary`.
- `--accent` is a muted volt-tinted tone, distinct from primary — use it for reference elements that want a _subtler_ brand tint than full volt (soft hover backgrounds, quiet badges), not as a primary substitute.

### "Ink" needs a context check, not a single fallback

`--ink` is a **static, non-theme-adaptive** dark color. It happens to equal `--foreground` in light mode and `--primary-foreground` in _both_ themes. That tells you its actual purpose: it's "the dark color that sits on top of a volt/primary surface" (e.g. text/icon color inside a filled primary badge or button), not general dark body text. So:

- Reference `text-ink` (or similar) sitting **on a volt/primary-colored background** (a filled icon badge, a filled button label) → `text-primary-foreground`. This stays correct in both themes because it equals `--ink` in both. Do not use `text-foreground` here — it flips in dark mode and can break contrast against a volt surface.
- Reference `text-ink`/dark text in a normal **adaptive body context** (plain paragraph, heading) → `text-foreground` instead.
- If genuinely unsure which case applies, default to `text-foreground` and flag it with `// TODO: verify ink mapping`, since that's the theme-safe choice.

### Surfaces — "ink2" / elevated-surface style backgrounds

`--surface` and `--surface-elevated` are exact duplicates of `--background`/`--card` in both themes — there is no separate hidden "darker card" tier. So:

- Reference elevated/panel surfaces (e.g. `bg-ink2`, `bg-surface-2`, any "card that sits on the page background") → `bg-card` / `text-card-foreground`.
- Opacity variants on that surface (e.g. `bg-ink2/60`) → same opacity applied to `bg-card` (`bg-card/60`). Be consistent about this across one component — don't mix `bg-card` and `bg-muted` for what was a single token in the reference.
- Reserve `bg-muted` for genuinely inset/muted areas (e.g. a disabled section, a subtle divider block), not general elevated panels.

### Remaining standard tokens

- `bg-background`, `text-foreground`, `bg-popover`, `text-popover-foreground`
- `bg-secondary`, `text-secondary-foreground`, `bg-muted`, `text-muted-foreground`
- `bg-destructive`, `border-border`, `ring-ring`, `bg-input`

### Everything else

- Keep layout/spacing/typography values as-is (`flex`, `p-4`, `grid`, `text-sm`, `max-w-*`), including reference-specific sizing like a custom `max-w-[900px]` or `text-[clamp(...)]` — these are layout decisions, not brand colors, and should be ported unless they conflict with a hard Kore convention.
- Radius: use `rounded-sm`/`md`/`lg`/`xl` (Kore's `--radius` token scale). Never `rounded-[12px]` or a raw pixel value.
- If truly no token matches something, use the closest one and add `// TODO: verify token`.

## 5. Typography and heading conventions

- Headings get `font-heading` globally via `@layer base` (maps to JetBrains Mono) — don't re-apply it manually on `h1`–`h6`, but do apply `font-heading` explicitly on non-heading elements that need the same typeface (e.g. a `<span>` styled to look like a heading).
- Kore has a shared `lib/accent-word.tsx` helper (`accentWord(text, accent?)`) that wraps a matched substring in a plain inline `text-primary` span. **This is the default** for admin-driven accent highlighting (used by hero, programmeGrid, ctaBanner blocks) — reach for it first.
- If the reference's accent treatment is _not_ a plain inline highlight — it sits on its own line via a break, is italicized, or has some other one-off treatment — do not force it through `accentWord` and silently drop the difference. Either:
  - Extend `accentWord` with an options param if the treatment is likely to recur, or
  - Implement it locally in the component if it's a one-off, with a comment noting it deliberately diverges from the shared helper and why.
    Line breaks, italics, and casing from the reference are part of its design and must show up in the migrated output one way or the other.
- Eyebrow/label text → use the `Eyebrow` component (`components/ui/eyebrow.tsx`), or `SectionHeading` (`features/pages/components/section-heading.tsx`) if you also need the paired `Reveal` + heading — don't hand-roll `text-[11px] uppercase tracking-[...]` again.

## 6. Icons and animation primitives

- Kore's icon set is **Phosphor** (`@phosphor-icons/react`, or `@phosphor-icons/react/ssr` for server components — used even inside `"use client"` files per existing convention, e.g. `mobile-nav.tsx`). The reference app uses `lucide-react`. Map by concept (`Plus` → `PlusIcon`, `ArrowRight` → `ArrowRightIcon`, etc.) — never introduce `lucide-react` into Kore.
- Kore has an existing `hugeicons` dependency too, but Phosphor is the dominant, established convention — default to Phosphor unless the user says otherwise.
- For scroll-triggered reveal/fade-in animation, use the existing `components/reveal.tsx` `Reveal` primitive (supports a `delay` prop) instead of hand-rolling an `IntersectionObserver`. This is the primitive every other homepage block renderer already uses for this exact effect.
- For animated count-up numbers, use `components/ui/stat.tsx` `Stat` rather than a custom animation loop.
- Any hand-built animation must respect `prefers-reduced-motion` (Tailwind `motion-reduce:*`), matching the convention in `Reveal` and `Stat`.

## 7. Component and primitive rules

### 7a. Primitives vs. bespoke design — the actual boundary

"Prefer existing primitives" applies to **generic, interchangeable UI elements** where the reference has no meaningfully different design from what the Kore primitive already provides — a plain button, a plain text input, a plain link, a plain card-as-container.

It does **not** mean: reach for the closest-named existing component whenever the reference happens to resemble it structurally. If the reference's version has a materially different interaction model or visual treatment than Kore's existing component — different open/close behavior, a custom icon + rotation, state-dependent border/background, a bespoke animation — **that is the actual design and must be reproduced**, even if it means hand-building the interactive markup rather than using the existing component as-is.

Decision rule: _if I swap in the existing primitive with its default behavior, does the user experience anything different from the reference?_ If yes, don't force-fit it. Either restyle it only via its supported variant/props, or build the bespoke markup, keeping from the primitive only what it gives you for free that the reference doesn't materially depend on (e.g. accessible keyboard handling, `aria-expanded` wiring) as a reference to replicate — not necessarily the component itself.

- **Prefer existing primitives** when there's no meaningful behavior/visual loss: don't hand-roll a styled `<Link>`, `<button>`, `<input>` when `ButtonLink`, `Button`, `Input`, `Card`, etc. already do the job.
  - Navigation that looks like a button → `<ButtonLink variant="..." size="...">`
  - Non-navigating action → `<Button variant="...">`
  - Only raw `<Link>`/`<a>` when no variant fits (inline text link, no padding) — e.g. Kore's `ArrowButtonLink` is the canonical CTA-with-arrow primitive; check it before hand-building an arrow link.
- When using a primitive, do NOT override its colors or sizing via `className` — use the closest existing variant. Only override layout (`flex`, `gap`, `justify-*`, `items-*`, `w-*`, `max-w-*`) via `className`.
- Check `components/ui/` (button, arrow-button-link, avatar, rating, field, card, eyebrow, etc.) and shared app components (`components/trust.tsx`, `components/brand/marks.tsx`, `features/pages/components/section-heading.tsx`) before building anything from scratch — this is the same search required in Step 3; don't skip it just because you're deep into implementation.
- Named export (default export for CMS block renderers — match `render-blocks.tsx` imports).
- Typed props interface above the component. No `any`.
- Use `cn(...)` from `lib/utils.ts` for conditional/merged class names, not manual string concatenation.

### 7b. Forms

If the migrated component includes a form, follow the established pattern in `components/auth/login-form.tsx`: `"use client"`, React Hook Form `useForm` + `zodResolver`, client-side Zod validation before dispatching a Server Action via `useActionState`/`startTransition`, and the `Field`/`FieldLabel`/`FieldError` primitives from `components/ui/field.tsx` — don't hand-roll form state or error display.

## 8. Server/client split for interactive blocks

If the component needs `useState`/effects/browser APIs (per Step 1) **and** it's a CMS block renderer that fetches Payload data, do not put `"use client"` on the file that fetches data. Split it, following the existing `programme-grid.tsx` (server) + `programme-grid-client.tsx` (client) pair as the literal template:

- `<name>.tsx` — server component. Fetches data (`getPublished...`, `resolveHref`, etc.), shapes it into a presentation-ready form (see Step 9 on presentation mappers), and renders `<NameClient ... />` with plain serializable props (rich text JSON from Payload passes through fine).
- `<name>-client.tsx` (`<Name>Client`) — `"use client"`. Owns all interactive state, animation, and the bespoke markup identified in Step 1.

- Server component by default (no `"use client"`) everywhere else.

## 9. CMS block work — the full path, in order

If Step 2 placed this as a CMS block, all of the following need to happen, in this order, not just the renderer file:

1. **Block config** — add/edit a file in `cms/blocks/` (e.g. `Faq.ts`): typed `Block` export with `slug` + `interfaceName`. Config only — no business logic. Reuse shared field fragments from `cms/blocks/fields/` where they fit:
   - `fields/link.ts` for a single CTA (label + internal page relationship or external URL) — used by content blocks.
   - `fields/nav-link-fields.ts` is for nav _arrays_ only (Header/Footer globals) — don't reuse it for a single in-content link.
   - Follow the recurring `heading` + optional `accentWord` (with an `admin.description`) pattern already used by other section blocks if the migrated component has a heading.
2. **Register the block** — add it to the `blocks` array in `cms/blocks/index.ts`.
3. **Renderer** — in `features/pages/components/blocks/x.tsx`: default export, props typed `{ block: XBlock }` (from `@/payload-types`), server component, fetches its own data, returns `null` on empty data. If interactive, this is the _server_ half of the Step 8 split.
4. **Wire the switch** — add the new `blockType` case in `features/pages/components/render-blocks.tsx`.
5. **Presentation mapper (if the CMS shape needs reshaping for display)** — put conversion logic in a `features/<f>/lib/*-presentation.ts` module (see `features/programmes/lib/programme-presentation.ts` as the template), not inline in the renderer or client component. If the reference needs presentation-only fields the CMS doesn't have (category tags, computed labels), follow the existing "enrichment keyed by slug, clearly flagged as a presentation-layer stopgap" pattern rather than inventing a new one.
6. **Access control** — public-read content blocks should use the shared `publicRead` helper from `cms/access/` (public sees only `_status: "published"`, staff see everything) rather than reimplementing per-block access logic.
7. **Regenerate types and migration** — after any Payload schema change: run `pnpm generate:types` then `pnpm migrate:create`. Never hand-edit `payload-types.ts` or files in `migrations/` — they're generated.
8. **Seed data** — if the block needs demo content, add it to the relevant file in `scripts/seed/data/` and wire it into `scripts/seed.ts` following the existing dependency-order + in-memory key→id lookup pattern. Don't insert content in an order that breaks relationship resolution.

## 10. Verify

- Run `pnpm build`. Fix any type errors until it passes.
- If the component has meaningful logic (data mapping, access rules, non-trivial state transitions), add or update tests following existing co-located `*.test.ts` conventions (see `features/billing/email.test.ts`, `features/video/lib/webhook.test.ts` for the pattern) rather than skipping tests because "it's just UI."
- **Re-read the reference file and your Step 1 checklist.** Go through it item by item and confirm each distinctive detail is present in the migrated output, expressed through Kore's tokens/primitives rather than removed. If any item was intentionally dropped or changed (e.g. because it only makes sense for the multi-coach reference product), say so explicitly in your summary to the user — don't silently omit it.
