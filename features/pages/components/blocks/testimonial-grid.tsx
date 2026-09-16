import type { TestimonialGridBlock } from "@/payload-types";
import { QuotesIcon, StarIcon, TrendUpIcon } from "@phosphor-icons/react/ssr";

import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/features/pages/components/section-heading";
import { cn } from "@/lib/utils";

import { getPublishedTestimonials, resolveHref } from "../../lib/pages";

type TestimonialGridProps = {
  block: TestimonialGridBlock;
};

/**
 * Derives a presenter's initials from their name (e.g. "Sarah M." -> "SM").
 * Fallback for testimonials without an `imageUrl`: the grid renders the
 * external image when set, otherwise this volt initials badge (the
 * reference design's default). No CMS content is changed.
 */
function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * A grid of testimonials pulled live from the `testimonials` collection,
 * matching the reference Kore testimonials design: an eyebrow + two-line
 * heading, a card grid where the first card spans two columns, and a volt
 * "outcome" result banner with an action link.
 *
 * Server-rendered: data comes from the CMS and there is no interactive state
 * beyond the shared `Reveal` scroll-fade, so no client half is needed.
 */
export default async function TestimonialGrid({ block }: TestimonialGridProps) {
  const testimonials = await getPublishedTestimonials({
    limit: block.limit ?? undefined,
    featuredOnly: block.featuredOnly === true,
  });

  if (testimonials.length === 0) {
    return null;
  }

  const href = await resolveHref(block.link);

  return (
    <section className="relative border-y border-border bg-surface/40 py-24 md:py-32">
      <div className="mx-auto max-w-310 px-5 md:px-8">
        <SectionHeading
          eyebrow={block.eyebrow}
          heading={block.heading}
          accent={block.accentWord}
          align="center"
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, i) => {
            const initials = initialsFromName(t.name);
            return (
              <Reveal
                key={t.id}
                delay={i * 90}
                className={i === 0 ? "lg:col-span-2" : undefined}
              >
                <figure
                  className={cn(
                    "flex h-full flex-col rounded-3xl border border-border p-7",
                    "transition-all duration-500 hover:-translate-y-1 hover:border-primary/40",
                    "bg-surface text-foreground",
                  )}
                >
                  <QuotesIcon className="size-7 text-primary" />

                  <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground/85">
                    &ldquo;{t.content}&rdquo;
                  </blockquote>

                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                    {t.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.imageUrl}
                        alt={t.name}
                        className="size-11 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-heading text-xs font-black text-primary-foreground">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-heading text-sm font-bold">
                          {t.name}
                        </span>
                        <span className="flex gap-0.5" aria-hidden="true">
                          {Array.from({ length: 5 }).map((_, s) => (
                            <StarIcon key={s} className="size-3 text-primary" />
                          ))}
                        </span>
                      </div>
                      {t.role && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {t.role}
                        </p>
                      )}
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>

        {(block.resultLabel || block.resultTitle) && (
          <Reveal delay={150}>
            <div className="mt-6 flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-primary px-8 py-9 text-primary-foreground md:flex-row md:px-12">
              <div>
                {block.resultLabel && (
                  <div className="flex items-center gap-3">
                    <TrendUpIcon className="size-6" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.24em]">
                      {block.resultLabel}
                    </span>
                  </div>
                )}
                {block.resultTitle && (
                  <p className="mt-3 font-heading text-3xl font-black uppercase leading-tight tracking-tight md:text-4xl">
                    {block.resultTitle}
                  </p>
                )}
              </div>

              {href && block.link?.label && (
                <a
                  href={href}
                  className="inline-flex shrink-0 items-center gap-3 rounded-full bg-primary-foreground px-7 py-4 text-sm font-bold uppercase tracking-wide text-paper transition-transform duration-300 hover:scale-[1.03]"
                >
                  {block.link.label}
                </a>
              )}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
