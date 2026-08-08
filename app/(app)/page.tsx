import CmsPage, {
  generateCmsMetadata,
} from "@/features/pages/components/cms-page";

// The site root renders the CMS "home" page, so it must always reflect the
// latest published content.
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return generateCmsMetadata({ slug: "home" });
}

/** The site root `/` is the CMS-managed "home" page — the canonical home. */
export default async function HomePage() {
  return <CmsPage slug="home" />;
}
