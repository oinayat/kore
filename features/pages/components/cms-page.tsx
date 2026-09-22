import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import RenderBlocks from "@/features/pages/components/render-blocks";

/**
 * Shared render path for CMS-managed Pages. Fetches the published `pages`
 * document by slug and composes its blocks — the single
 * "payload → page → render" chain used across every site page.
 *
 * Drafts are only ever read when Next.js draft mode is enabled — which only
 * happens after an admin/coach session is verified in /api/preview. Public
 * traffic always reads `_status: "published"` explicitly: the Local API
 * bypasses access control by default, so the `publicRead` constraint cannot
 * be relied on here and must be stated in the query itself.
 */
export default async function CmsPage({ slug }: { slug: string }) {
  const payload = await getPayload({ config });

  const isPreview = (await draftMode()).isEnabled;

  const { docs } = await payload.find({
    collection: "pages",
    draft: isPreview,
    limit: 1,
    depth: 1,
    where: {
      slug: { equals: slug },
      ...(isPreview ? {} : { _status: { equals: "published" } }),
    },
  });

  const page = docs[0];

  if (!page) {
    notFound();
  }

  return (
    <article>
      {page.layout && page.layout.length > 0 ? (
        <RenderBlocks layout={page.layout} />
      ) : (
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>
        </div>
      )}
    </article>
  );
}

/** SEO metadata derived from the published page document. */
export async function generateCmsMetadata({
  slug,
}: {
  slug: string;
}): Promise<Metadata> {
  const payload = await getPayload({ config });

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
