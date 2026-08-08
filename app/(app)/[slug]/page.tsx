import { redirect } from "next/navigation";

import CmsPage, {
  generateCmsMetadata,
} from "@/features/pages/components/cms-page";

// Public Pages are CMS-managed; always render the latest published content.
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "home") {
    return { title: "Home" };
  }
  return generateCmsMetadata({ slug });
}

/**
 * Serves any published `Pages` document by slug. The "home" page is served
 * at the site root `/`, so a bare `/home` is redirected to the canonical URL
 * rather than rendering a duplicate home.
 */
export default async function CmsPageRoute({ params }: PageProps) {
  const { slug } = await params;

  if (slug === "home") {
    redirect("/");
  }

  return <CmsPage slug={slug} />;
}
