import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageAtmosphere } from "@/components/page-atmosphere";
import { PageIntro } from "@/components/page-intro";
import { Reveal } from "@/components/reveal";
import { getPublishedNutritionGuideBySlug } from "@/features/pages/lib/pages";

// Nutrition guides are CMS-managed; always render the latest published content.
export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getPublishedNutritionGuideBySlug(slug);

  if (!guide) return {};

  return {
    title: guide.title,
    description: guide.summary,
  };
}

/**
 * Public nutrition guide detail page.
 *
 * Serves a single published `nutrition-guides` document by slug — the target
 * of every card in the `nutritionGuideGrid` block. Guides are public marketing
 * content (not purchase-gated), so there is no entitlement check here; the
 * published-only filter in the query is the whole access rule, and a draft or
 * unknown slug falls through to the branded 404 rather than leaking content.
 */
export default async function NutritionGuidePage({ params }: PageProps) {
  const { slug } = await params;

  const guide = await getPublishedNutritionGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const cover = typeof guide.coverImage === "object" ? guide.coverImage : null;

  return (
    <div className="relative">
      <PageAtmosphere />

      {/* Header — breadcrumb, eyebrow, title, summary */}
      <section className="relative section-y">
        <div className="container-kore relative">
          <PageIntro
            breadcrumb={[
              { label: "Home", href: "/" },
              { label: "Nutrition", href: "/nutrition" },
              { label: guide.title },
            ]}
            eyebrow="Nutrition guide"
            heading={guide.title}
            lead={guide.summary}
          />
        </div>
      </section>

      {/* Cover image */}
      {cover?.url && (
        <section className="relative pb-4">
          <div className="container-kore">
            <Reveal delay={120}>
              <div className="mx-auto max-w-4xl overflow-hidden rounded-4xl border border-border/70">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover.url}
                  alt={cover.alt}
                  className="aspect-video w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Guide body */}
      <section className="relative pb-24 md:pb-32">
        <div className="container-kore">
          <div className="mx-auto max-w-3xl">
            {guide.content ? (
              <Reveal delay={90}>
                <div className="prose prose-muted">
                  <RichText data={guide.content} />
                </div>
              </Reveal>
            ) : (
              // Empty state: a published guide with no body copy yet.
              <p className="text-muted-foreground">
                This guide is being written — check back soon.
              </p>
            )}

            <Reveal delay={150}>
              <div className="mt-14 border-t border-border pt-8">
                <Link
                  href="/nutrition"
                  className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                >
                  ← Back to all guides
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
