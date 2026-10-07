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
  type?: ("internal" | "route" | "external") | null;
  page?: (number | Page) | null;
  route?: string | null;
  url?: string | null;
  label?: string | null;
};

/** Resolves a Page slug to its public URL — "home" is served at the root. */
export function pageHref(slug: string): string {
  return slug === "home" ? "/" : `/${slug}`;
}

/**
 * The nav-item shape emitted by `navLinkFields`, shared by the Header and
 * Footer globals (`cms/blocks/fields/nav-link-fields.ts`).
 *
 * `page` arrives in two shapes depending on the read's `depth`: a populated
 * object (has `slug`) once expanded, or a bare id when the relationship cannot
 * be joined — e.g. a target page with no published row to resolve against.
 */
export type NavLinkFields = {
  id?: string | null;
  label?: string | null;
  type?: ("internal" | "external") | null;
  page?: (number | Page) | null;
  url?: string | null;
  openInNewTab?: boolean | null;
};

/** A nav item reduced to what the site chrome needs to render a link. */
export type ResolvedNavLink = {
  key: string;
  label: string;
  href: string;
  openInNewTab: boolean;
};

/**
 * Resolves bare page ids to slugs in a single query.
 *
 * Published-only: main-table read + explicit `_status: "published"` — the Local
 * API bypasses access control by default, so the constraint must be stated in
 * the query. `select` narrows the result to the one field needed, and batching
 * the ids into one `in` query avoids an N+1 read per link.
 */
async function resolvePageSlugsById(
  ids: number[],
): Promise<Map<number, string>> {
  const uniqueIds = [...new Set(ids)];
  if (uniqueIds.length === 0) return new Map();

  const payload = await getPayloadClient();
  try {
    const { docs } = await payload.find({
      collection: "pages",
      draft: false,
      depth: 0,
      limit: uniqueIds.length,
      select: { slug: true },
      where: {
        id: { in: uniqueIds },
        _status: { equals: "published" },
      },
    });
    return new Map(docs.map((doc) => [doc.id, doc.slug]));
  } catch {
    return new Map();
  }
}

/**
 * Resolves a nav-item array (the Header/Footer `navItems` globals) to hrefs.
 *
 * Both globals share one field shape, so both resolve through here instead of
 * each re-implementing the populated-vs-bare-id handling — the drift that let
 * the footer fall back to a dead `#` anchor while the header resolved
 * correctly. Items whose target cannot be resolved are dropped, so the chrome
 * never advertises a link that goes nowhere.
 */
export async function resolveNavLinks(
  items?: NavLinkFields[] | null,
): Promise<ResolvedNavLink[]> {
  const navItems = items ?? [];

  // Gather bare ids up front so every one resolves in a single query.
  const bareIds = navItems.flatMap((item) =>
    item.type !== "external" && typeof item.page === "number"
      ? [item.page]
      : [],
  );
  const slugsById = await resolvePageSlugsById(bareIds);

  return navItems.flatMap((item, index) => {
    const key = String(item.id ?? index);
    const openInNewTab = item.openInNewTab ?? false;

    if (item.type === "external") {
      const href = item.url?.trim();
      return href ? [{ key, label: item.label ?? "", href, openInNewTab }] : [];
    }

    const slug =
      typeof item.page === "object" && item.page
        ? item.page.slug
        : typeof item.page === "number"
          ? slugsById.get(item.page)
          : undefined;

    return slug
      ? [{ key, label: item.label ?? "", href: pageHref(slug), openInNewTab }]
      : [];
  });
}

export async function resolveHref(
  link?: BlockLink | null,
): Promise<string | null> {
  if (!link) return null;

  if (link.type === "external") {
    return link.url || null;
  }

  // Code-driven Next route (e.g. /programmes) — no CMS Page involved, so
  // there is nothing to look up. The field is a select of known routes, so
  // the value is safe to return verbatim.
  if (link.type === "route") {
    return link.route || null;
  }

  const page = link.page;
  if (!page) return null;

  if (typeof page !== "number") {
    return pageHref(page.slug);
  }

  const slugsById = await resolvePageSlugsById([page]);
  const slug = slugsById.get(page);
  return slug ? pageHref(slug) : null;
}
