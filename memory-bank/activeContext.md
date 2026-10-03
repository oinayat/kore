# Active Context

## Current Focus

Migrating the interior routes (`/programmes`, `/programmes/[slug]`, `/nutrition/[slug]`) and the `pageHeader` block onto the shared `Section` primitive, then deleting the `container-kore`/`section-y` utilities.

## Next

- Decide whether `hero` should be homepage-scoped via Payload `filterOptions`, or stay selectable on every page.
- Decide the homepage hero CTA target — the `link` field's `pages` relation cannot reach the code-driven `/programmes` route.
- Decide whether block thumbnails (`admin.images`) are worth adding image assets for.
- Decide whether to `pnpm push` the commits ahead of `origin/main`.
