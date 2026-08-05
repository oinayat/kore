import { notFound } from "next/navigation";
import { getPayload } from "payload";
import { RichText } from "@payloadcms/richtext-lexical/react";

import config from "@payload-config";

export const metadata = {
  title: "About",
};

export default async function AboutPage() {
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "pages",
    // Only show published content on the public site.
    draft: false,
    limit: 1,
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
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>

      {page.content && (
        <div className="mt-8 prose prose-muted">
          <RichText data={page.content} />
        </div>
      )}
    </div>
  );
}
