---
name: component-migration
description: Migrate a component from the reference app (simple React + Tailwind) into this repo following .clinerules/00-architecture.md conventions.
---

# Component Migration

## Input

- User provides the source component path in the reference app. Read it before doing anything.

> **Version check:** Before implementing, check `package.json` for the target repo's installed versions. Do not copy version-sensitive syntax or APIs from the reference app without verifying compatibility. For patterns already used throughout this repo, follow local conventions. For potentially version-sensitive APIs, query `grounded-docs` before implementing.

## Product Context

The reference app is a **multi-coach platform** (many coaches, categories, "find your coach"). This app is a **single-coach platform** (one coach, one brand). When migrating:

- "Find your coach" → "Book a session" / "Start training"
- "Our coaches" / "Meet the team" → remove or replace with single-coach content
- Coach category filters, coach grids, "top coaches" → do NOT migrate. If the reference has a section that only makes sense for multiple coaches, STOP and ask.
- "Join 12,000+ athletes" → keep (social proof works for single coach too)
- Any "coach" in a plural/team sense → adapt to singular or remove

## 1. Read source

- Read the referenced file. Identify what it renders and whether it needs data fetching, state, effects, or browser APIs.

## 2. Decide placement (from .clinerules/00-architecture.md placement table)

- CMS block renderer (renders a `Page.layout` block) → `features/pages/components/blocks/x.tsx`
- Shared reusable component (used across features) → `components/` (product) or `components/ui/` (primitive, no business logic)
- Feature-only component (one feature) → `features/<f>/components/x.tsx`
- If it doesn't clearly fit a row, STOP and ask. Never create a new top-level folder.

## 3. Convert Tailwind colors to shadcn tokens

- Replace raw color classes (e.g. `bg-white`, `text-gray-500`, `border-black`) with tokens from the 00-architecture.md Styling section:
  - `bg-background`, `text-foreground`, `bg-card`, `text-card-foreground`
  - `bg-primary`, `text-primary-foreground`, `bg-secondary`, `text-secondary-foreground`
  - `bg-muted`, `text-muted-foreground`, `bg-accent`, `text-accent-foreground`
  - `bg-destructive`, `border-border`, `ring-ring`, `bg-input`
  - brand: `volt`, `volt-dim`, `volt-bright` — **header, icons, and brand marks ONLY** (`components/brand/`, `site-header.tsx`). In app body, map brand/accent colors to `primary`/`bg-primary`/`text-primary-foreground` instead.
- Keep layout/spacing/typography classes (`flex`, `p-4`, `grid`, `text-sm`, `rounded-*`, `max-w-*`) as-is.
- Radius: use `rounded-sm`/`rounded-md`/`rounded-lg`/`rounded-xl` (shadcn `--radius` tokens). Never `rounded-[12px]` or raw pixel values.
- If no token matches, use the closest one and add `// TODO: verify token` on that line.

## 4. CMS block renderer only

- Props interface typed above the component: `{ block: XBlock }` (XBlock from `@/payload-types`).
- Fetches its own data (see `features/pages/components/blocks/programme-grid.tsx` using `getPublishedProgrammes`).
- Wire the `blockType` into the switch in `features/pages/components/render-blocks.tsx`.
- Match the surrounding block renderers' export style; register the backing block config if it doesn't exist (see 00-architecture.md CMS Block Convention).

## 5. Component rules

- **Prefer existing primitives.** If `components/ui/` or `components/` already has a component that does the job, use it. Do NOT hand-roll a styled `<Link>`, `<button>`, `<input>`, etc. when `ButtonLink`, `Button`, `Input`, `Card`, etc. exist.
  - Navigation that looks like a button → `<ButtonLink variant="..." size="...">`
  - Non-navigating action → `<Button variant="...">`
  - Only use raw `<Link>` or `<a>` when no variant fits (e.g. inline text link, no padding).
- When using a primitive (`ButtonLink`, `ArrowButtonLink`, `Button`, `Input`, `Card`, etc.), do NOT override its colors or sizing via `className`. Use the closest existing variant. Only override layout (`flex`, `gap`, `justify-*`, `items-*`, `w-*`, `max-w-*`) via `className`.
- Named export (default export for CMS block renderers — match `render-blocks.tsx` imports).
- Typed props interface above the component.
- No `any`.
- Server component by default (no `"use client"`).
- Add `"use client"` only if it uses state, effects, or browser APIs.

## 6. Verify

- Run `pnpm build`. Fix any type errors until it passes.
