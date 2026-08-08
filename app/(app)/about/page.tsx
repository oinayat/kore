import { notFound } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import RenderBlocks from "@/features/pages/components/render-blocks";

export const metadata = {
  title: "About",
};

// Public Pages are CMS-managed; always render the latest published content.
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "pages",
    // Only show published content on the public site.
    draft: false,
    limit: 1,
    depth: 1,
    where: {
      slug: {
        equals: "about",
      },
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
