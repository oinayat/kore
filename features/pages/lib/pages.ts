import config from "@payload-config";
import { getPayload } from "payload";

import type {
  Faq,
  NutritionGuide,
  Page,
  Programme,
  Testimonial,
} from "@/payload-types";

const DEFAULT_LIMIT = 8;

async function getPayloadClient() {
  return getPayload({ config });
}

export async function getPublishedProgrammes(
  limit?: number,
): Promise<Programme[]> {
  const payload = await getPayloadClient();

  // Published-only: main-table read + explicit `_status: "published"` — the
  // Local API bypasses access control by default, so the constraint must be
  // stated in the query (and drafts only ever live in the versions table).
  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    sort: "title",
    depth: 1,
    limit: limit ?? DEFAULT_LIMIT,
    where: { _status: { equals: "published" } },
  });

  return docs;
}

export async function getPublishedTestimonials(options?: {
  limit?: number;
  featuredOnly?: boolean;
}): Promise<Testimonial[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "testimonials",
    sort: "name",
    depth: 1,
    limit: options?.limit ?? DEFAULT_LIMIT,
    ...(options?.featuredOnly ? { where: { featured: { equals: true } } } : {}),
  });
  return docs;
}

export async function getPublishedFaqs(): Promise<Faq[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "faqs",
    sort: "order",
    limit: DEFAULT_LIMIT,
  });
  return docs;
}

/** Published nutrition guides, optionally restricted to featured ones. */
export async function getPublishedNutritionGuides(options?: {
  limit?: number;
  featuredOnly?: boolean;
}): Promise<NutritionGuide[]> {
  const payload = await getPayloadClient();
  // Published-only: main-table read + explicit `_status: "published"` — the
  // Local API bypasses access control by default, so the constraint must be
  // stated in the query (and drafts only ever live in the versions table).
  //
  // Both constraints must be merged into a SINGLE `where` object. Spreading a
  // conditional `where` in front of the explicit one silently overwrites it, so
  // `featuredOnly` would be dropped and the filter would never apply.
  const { docs } = await payload.find({
    collection: "nutrition-guides",
    draft: false,
    sort: "-featured",
    depth: 1,
    limit: options?.limit ?? DEFAULT_LIMIT,
    where: {
      _status: { equals: "published" },
      ...(options?.featuredOnly ? { featured: { equals: true } } : {}),
    },
  });
  return docs;
}

/**
 * A single published nutrition guide by slug, with `coverImage` populated.
 *
 * Used by the public guide detail route (`/nutrition/[slug]`). `depth: 1` is
 * sufficient here: `content` is richText JSON rather than a relationship, so
 * the cover image is the only field that needs expanding.
 */
export async function getPublishedNutritionGuideBySlug(
  slug: string,
): Promise<NutritionGuide | null> {
  const payload = await getPayloadClient();
  // Published-only: main-table read + explicit `_status: "published"` — the
  // Local API bypasses access control by default, so the constraint must be
  // stated in the query (and drafts only ever live in the versions table).
  const { docs } = await payload.find({
    collection: "nutrition-guides",
    draft: false,
    limit: 1,
    depth: 1,
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
  });

  return docs[0] ?? null;
}

export type BlockLink = {
  type?: ("internal" | "external") | null;
  page?: (number | Page) | null;
  url?: string | null;
  label?: string | null;
};

/** Resolves a Page slug to its public URL — "home" is served at the root. */
export function pageHref(slug: string): string {
  return slug === "home" ? "/" : `/${slug}`;
}

/**
 * Resolves a `pages` relationship value to its slug.
 *
 * Payload relationships arrive in two shapes depending on the read's `depth`:
 * a populated object (has `slug`), or a bare id when unexpanded. Nav-style
 * globals can hold either, so both are normalised here rather than at each
 * call site — an unexpanded id is looked up, and a missing page yields `null`
 * so callers can drop the link instead of rendering a dead `#` anchor.
 */
export async function resolvePageSlug(
  page: number | Page | null | undefined,
): Promise<string | null> {
  if (page === null || page === undefined) return null;

  if (typeof page === "object") {
    return page.slug ?? null;
  }

  const payload = await getPayloadClient();
  try {
    const { docs } = await payload.find({
      collection: "pages",
      draft: false,
      depth: 0,
      limit: 1,
      where: { id: { equals: page }, _status: { equals: "published" } },
    });
    return docs[0]?.slug ?? null;
  } catch {
    return null;
  }
}

export async function resolveHref(
  link?: BlockLink | null,
): Promise<string | null> {
  if (!link) return null;

  if (link.type === "external") {
    return link.url || null;
  }

  const page = link.page;
  if (!page) return null;

  if (typeof page !== "number") {
    return pageHref(page.slug);
  }

  const payload = await getPayloadClient();
  try {
    const { docs } = await payload.find({
      collection: "pages",
      draft: false,
      depth: 0,
      limit: 1,
      where: { id: { equals: page }, _status: { equals: "published" } },
    });
    const resolved = docs[0];
    return resolved ? pageHref(resolved.slug) : null;
  } catch {
    return null;
  }
}
