import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import RenderBlocks from "@/features/pages/components/render-blocks";
import { getCurrentUser } from "@/lib/auth/session";

import { DraftPreviewBanner } from "./draft-preview-banner";
import { RefreshRouteOnSave } from "./refresh-route-on-save";

/**
 * Shared render path for CMS-managed Pages. Fetches the `pages` document by
 * slug and composes its blocks — the single "payload → page → render" chain
 * used across every site page.
 *
 * Published-only for public traffic: Payload keeps the main table at the last
 * published state (drafts live only in the versions table), so a `draft: false`
 * read plus an explicit `_status: "published"` constraint is the published
 * document — stable while the admin has newer drafts saved. The Local API
 * bypasses access control by default, so the constraint must be stated in the
 * query rather than left to `publicRead`.
 *
 * The one exception is staff Live Preview: when Next.js draft mode is enabled
 * (only ever by the staff-gated `app/api/preview` route) AND the visitor is
 * admin/coach, the draft is read instead. Both conditions are required, so a
 * leaked bypass cookie alone can never surface unpublished content.
 */
export default async function CmsPage({ slug }: { slug: string }) {
  const payload = await getPayload({ config });

  const { isEnabled: isDraftMode } = await draftMode();
  const user = isDraftMode ? await getCurrentUser() : null;
  const canPreview =
    isDraftMode && (user?.role === "admin" || user?.role === "coach");

  const { docs } = await payload.find({
    collection: "pages",
    // Draft reads happen only on the explicit preview path below.
    draft: canPreview,
    limit: 1,
    depth: 1,
    // Preview bypasses access control and drops the published-only filter; the
    // public path is unchanged (last published state + explicit _status).
    ...(canPreview ? { overrideAccess: true } : {}),
    where: canPreview
      ? { slug: { equals: slug } }
      : { slug: { equals: slug }, _status: { equals: "published" } },
  });

  const page = docs[0];

  if (!page) {
    notFound();
  }

  return (
    <>
      {canPreview ? <DraftPreviewBanner /> : null}
      <article>
        {canPreview ? <RefreshRouteOnSave /> : null}
        {page.layout && page.layout.length > 0 ? (
          <RenderBlocks layout={page.layout} />
        ) : (
          <div className="container mx-auto px-4 py-16">
            <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>
          </div>
        )}
      </article>
    </>
  );
}

/** SEO metadata derived from the published page document. */
export async function generateCmsMetadata({
  slug,
}: {
  slug: string;
}): Promise<Metadata> {
  const payload = await getPayload({ config });

  // Published document only — same rule as the page render above.
  const { docs } = await payload.find({
    collection: "pages",
    draft: false,
    limit: 1,
    depth: 0,
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
  });

  const page = docs[0];

  return page ? { title: page.title } : {};
}
