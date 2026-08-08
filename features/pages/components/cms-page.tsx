import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import RenderBlocks from "@/features/pages/components/render-blocks";

/**
 * Shared render path for CMS-managed Pages. Fetches the published `pages`
 * document by slug and composes its blocks — the single
 * "payload → page → render" chain used across every site page.
 */
export default async function CmsPage({ slug }: { slug: string }) {
  const payload = await getPayload({ config });

  // Read the latest draft for Live Preview; public access is restricted to published content.
  const { docs } = await payload.find({
    collection: "pages",
    draft: true,
    limit: 1,
    depth: 1,
    where: {
      slug: { equals: slug },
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
    },
  });

  const page = docs[0];

  return page ? { title: page.title } : {};
}
