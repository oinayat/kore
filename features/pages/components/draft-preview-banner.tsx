/**
 * Preview-mode notice for staff Live Preview.
 *
 * Rendered only when a page is being viewed under draft mode with a staff
 * session (see `cms-page.tsx`), so it never appears on the public site. It
 * makes preview state obvious — and one click reversible — because Next.js
 * draft mode persists across the whole browser session, not just the preview
 * iframe. The link targets the `app/api/exit-preview` route handler, so a plain
 * anchor is used (a `Link` would prefetch a GET with a side effect).
 */
export function DraftPreviewBanner() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-border bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground">
      <span>Draft preview — you are viewing unpublished changes.</span>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a
        href="/api/exit-preview"
        className="rounded-full bg-primary-foreground/15 px-3 py-0.5 text-xs font-semibold transition-colors hover:bg-primary-foreground/25"
      >
        Exit preview
      </a>
    </div>
  );
}
