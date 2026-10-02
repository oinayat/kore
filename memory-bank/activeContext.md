# Active Context

## Current Focus

Homepage bands all render through the new `Section` primitive instead of repeating per-block container classes.

## Next

- Decide whether `hero` should be homepage-scoped via Payload `filterOptions`, or stay selectable on every page.
- Decide the homepage hero CTA target — the `link` field's `pages` relation cannot reach the code-driven `/programmes` route.
- Decide whether block thumbnails (`admin.images`) are worth adding image assets for.
- Migrate interior routes and the `pageHeader` block to `Section`, then delete the `container-kore`/`section-y` utilities from `globals.css`.
- Decide whether to `pnpm push` the commits ahead of `origin/main`.
