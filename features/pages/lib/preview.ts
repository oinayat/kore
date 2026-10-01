/**
 * Live Preview / Draft Preview URL helpers.
 *
 * Deliberately free of `server-only`, `next/headers`, and any app runtime
 * import so the Payload collection config (`cms/collections/Pages.ts`) can
 * import it to build the admin Preview / Live Preview button URL. The
 * draft-mode entry route (`app/api/preview/route.ts`) is the actual security
 * boundary — this module only builds and validates the path it is handed.
 */

/** Public path a CMS page slug is served at — "home" lives at the site root. */
export function pagePathForSlug(slug: string): string {
  return slug === "home" ? "/" : `/${slug}`;
}

/**
 * Builds the URL embedded in a Pages document's Preview / Live Preview button.
 *
 * Points at the draft-mode entry route (`/api/preview`), which validates the
 * secret, authorises the editor, enables Next draft mode, and redirects to the
 * real page. Returns `null` when the document has no slug yet — Payload hides
 * the Preview / Live Preview button when the URL resolves to `null`.
 *
 * `slug` is typed `unknown` because Payload's collection-config types expose the
 * document loosely (an `import type { Page }` here would not line up with the
 * `preview`/`livePreview` call signatures). The value is narrowed below.
 */
export function generatePreviewPath({
  slug,
}: {
  slug?: unknown;
}): string | null {
  const value = typeof slug === "string" ? slug : null;
  if (!value) return null;

  const params = new URLSearchParams({
    path: pagePathForSlug(value),
    previewSecret: process.env.PREVIEW_SECRET ?? "",
  });

  return `/api/preview?${params.toString()}`;
}

/**
 * Only relative, same-origin paths are safe preview targets. Rejects absolute
 * URLs (`https://evil.com`) and protocol-relative targets (`//evil.com`) so the
 * preview route can never be used as an open redirect.
 */
export function isSafePreviewPath(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//");
}
