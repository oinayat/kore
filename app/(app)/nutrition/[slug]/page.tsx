import { RichText } from "@payloadcms/richtext-lexical/react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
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
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-140 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-48 right-[-10%] h-140 w-140 rounded-full bg-primary/10 blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-120 w-120 rounded-full bg-muted blur-[120px]" />
      </div>

      {/* Header — breadcrumb, eyebrow, title, summary */}
      <section className="relative py-22">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <nav
                aria-label="Breadcrumb"
                className="mb-7 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground"
              >
                <Link
                  href="/"
                  className="transition-colors hover:text-foreground"
                >
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href="/nutrition"
                  className="transition-colors hover:text-foreground"
                >
                  Nutrition
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-foreground">{guide.title}</span>
              </nav>
            </Reveal>

            <Reveal delay={60}>
              <Eyebrow variant="compact">Nutrition guide</Eyebrow>
            </Reveal>

            <Reveal delay={90}>
              <h1 className="mt-5 text-[clamp(2.2rem,5.2vw,4rem)] font-black uppercase leading-[0.94] tracking-[-0.02em]">
                {guide.title}
              </h1>
            </Reveal>

            {guide.summary && (
              <Reveal delay={150}>
                <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl">
                  {guide.summary}
                </p>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* Cover image */}
      {cover?.url && (
        <section className="relative pb-4">
          <div className="container mx-auto px-4 md:px-6">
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
        <div className="container mx-auto px-4 md:px-6">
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
