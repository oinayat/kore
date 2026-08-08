import { getPayload } from "payload";
import config from "@payload-config";

import type { Faq, Page, Programme, Testimonial } from "@/payload-types";

/**
 * Default page size for the paginated find calls below. Kept consistent so
 * grids render a predictable number of items unless a block overrides it.
 */
const DEFAULT_LIMIT = 10;

async function getPayloadClient() {
  return getPayload({ config });
}

/** Published programmes ordered by title with media populated for covers. */
export async function getPublishedProgrammes(
  limit?: number,
): Promise<Programme[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    sort: "title",
    depth: 1,
    limit: limit ?? DEFAULT_LIMIT,
  });
  return docs;
}

/** Public testimonials, optionally restricted to featured ones. */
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

/** Public FAQs ordered by their configured display order. */
export async function getPublishedFaqs(): Promise<Faq[]> {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "faqs",
    sort: "order",
    limit: DEFAULT_LIMIT,
  });
  return docs;
}

/**
 * Shape of a block `link` group (label + internal page or external URL).
 * The generated block types are structurally assignable to this.
 */
export type BlockLink = {
  type?: ("internal" | "external") | null;
  page?: (number | Page) | null;
  url?: string | null;
  label?: string | null;
};

/**
 * Resolves a block link into an `href` string (or null when not configured).
 * External links are returned directly; internal links are resolved to the
 * `/slug` of the linked page (fetching the slug when the relation was not
 * populated at depth).
 */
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
    return `/${page.slug}`;
  }

  const payload = await getPayloadClient();
  try {
    const resolved = await payload.findByID({
      collection: "pages",
      id: page,
      draft: false,
      depth: 0,
    });
    return resolved ? `/${resolved.slug}` : null;
  } catch {
    return null;
  }
}
