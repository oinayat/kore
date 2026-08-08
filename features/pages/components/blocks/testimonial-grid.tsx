import type { TestimonialGridBlock } from "@/payload-types";

import { getPublishedTestimonials } from "../../lib/pages";

type TestimonialGridProps = {
  block: TestimonialGridBlock;
};

/** A grid of testimonials pulled live from the `testimonials` collection. */
export default async function TestimonialGrid({ block }: TestimonialGridProps) {
  const testimonials = await getPublishedTestimonials({
    limit: block.limit ?? undefined,
    featuredOnly: block.featuredOnly === true,
  });

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="container mx-auto px-4 py-16">
      {block.heading && (
        <h2 className="text-center text-3xl font-bold tracking-tight">
          {block.heading}
        </h2>
      )}
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((testimonial) => (
          <figure
            key={testimonial.id}
            className="flex flex-col rounded-lg border border-border p-6"
          >
            <blockquote className="flex-1 text-muted-foreground">
              &ldquo;{testimonial.content}&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-sm font-medium">
              {testimonial.name}
              {testimonial.role ? ` — ${testimonial.role}` : ""}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
