import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPayload } from "payload";

import type { NutritionGuide, Page } from "@/payload-types";

import {
  getPublishedNutritionGuideBySlug,
  getPublishedNutritionGuides,
  resolveHref,
  resolveNavLinks,
  type BlockLink,
} from "./pages";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@payload-config", () => ({ default: {} }));

const mockedGetPayload = vi.mocked(getPayload);

const guide = {
  id: 1,
  title: "High-Protein Meal Prep Made Simple",
  slug: "high-protein-meal-prep",
  summary: "Prep a week of high-protein meals in under two hours.",
} as unknown as NutritionGuide;

/**
 * Configures the mocked Payload client so `find` returns the given docs, and
 * returns the `find` mock for asserting the query issued.
 */
function mockFind(docs: unknown[]) {
  const find = vi.fn(() => Promise.resolve({ docs }));
  mockedGetPayload.mockResolvedValue({ find } as never);
  return find;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getPublishedNutritionGuides", () => {
  // Regression: the featured filter used to be spread into a `where` key that
  // the explicit published filter then overwrote, so `featuredOnly` never
  // applied. Both constraints must survive in the same object.
  it("keeps the published filter when featuredOnly is on", async () => {
    const find = mockFind([guide]);

    await getPublishedNutritionGuides({ featuredOnly: true });

    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          _status: { equals: "published" },
          featured: { equals: true },
        },
      }),
    );
  });

  it("omits the featured filter when featuredOnly is off", async () => {
    const find = mockFind([guide]);

    await getPublishedNutritionGuides({ featuredOnly: false });

    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { _status: { equals: "published" } },
      }),
    );
  });

  it("defaults the limit to 8", async () => {
    const find = mockFind([guide]);

    await getPublishedNutritionGuides();

    expect(find).toHaveBeenCalledWith(expect.objectContaining({ limit: 8 }));
  });
});

describe("getPublishedNutritionGuideBySlug", () => {
  it("returns the matching guide", async () => {
    mockFind([guide]);

    await expect(
      getPublishedNutritionGuideBySlug("high-protein-meal-prep"),
    ).resolves.toEqual(guide);
  });

  it("returns null when no guide matches", async () => {
    mockFind([]);

    await expect(
      getPublishedNutritionGuideBySlug("does-not-exist"),
    ).resolves.toBeNull();
  });

  // The Local API bypasses access control by default, so the published-only
  // constraint has to be stated in the query — a draft must never surface here.
  it("reads the main table with an explicit published filter", async () => {
    const find = mockFind([guide]);

    await getPublishedNutritionGuideBySlug("high-protein-meal-prep");

    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "nutrition-guides",
        draft: false,
        where: {
          slug: { equals: "high-protein-meal-prep" },
          _status: { equals: "published" },
        },
      }),
    );
  });
});

/** A page relationship that Payload already expanded (depth ≥ 1). */
function populatedPage(slug: string): Page {
  return { id: 42, slug } as unknown as Page;
}

describe("resolveHref", () => {
  it("returns null for a missing link", async () => {
    await expect(resolveHref(null)).resolves.toBeNull();
    await expect(resolveHref(undefined)).resolves.toBeNull();
  });

  it("returns an external URL as-is", async () => {
    await expect(
      resolveHref({
        type: "external",
        url: "https://example.com",
      } as BlockLink),
    ).resolves.toBe("https://example.com");
  });

  it("resolves a code-driven site route without querying", async () => {
    await expect(
      resolveHref({ type: "route", route: "/programmes" } as BlockLink),
    ).resolves.toBe("/programmes");
    expect(mockedGetPayload).not.toHaveBeenCalled();
  });

  it("returns null when a route link has no route selected", async () => {
    await expect(
      resolveHref({ type: "route", route: null } as BlockLink),
    ).resolves.toBeNull();
    await expect(
      resolveHref({ type: "route" } as BlockLink),
    ).resolves.toBeNull();
  });

  it("resolves an already-expanded internal page without querying", async () => {
    await expect(
      resolveHref({
        type: "internal",
        page: populatedPage("about"),
      } as BlockLink),
    ).resolves.toBe("/about");
    expect(mockedGetPayload).not.toHaveBeenCalled();
  });

  // Shares the bare-id lookup with the nav helper, so it must stay
  // published-only — an unpublished page must not resolve to a live URL.
  it("resolves a bare id through a published-only lookup", async () => {
    const find = mockFind([{ id: 7, slug: "nutrition" }]);

    await expect(
      resolveHref({ type: "internal", page: 7 } as BlockLink),
    ).resolves.toBe("/nutrition");

    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "pages",
        draft: false,
        where: { id: { in: [7] }, _status: { equals: "published" } },
      }),
    );
  });

  it("returns null when the bare id resolves to no published page", async () => {
    mockFind([]);

    await expect(
      resolveHref({ type: "internal", page: 7 } as BlockLink),
    ).resolves.toBeNull();
  });
});

describe("resolveNavLinks", () => {
  it("resolves an expanded internal page to its href", async () => {
    const result = await resolveNavLinks([
      {
        id: "a",
        label: "About",
        type: "internal",
        page: populatedPage("about"),
        openInNewTab: false,
      },
    ]);

    expect(result).toEqual([
      { key: "a", label: "About", href: "/about", openInNewTab: false },
    ]);
  });

  // "home" is served at the site root, not at /home.
  it("maps the home page to the root path", async () => {
    const result = await resolveNavLinks([
      {
        id: "a",
        label: "Home",
        type: "internal",
        page: populatedPage("home"),
        openInNewTab: false,
      },
    ]);

    expect(result[0]?.href).toBe("/");
  });

  it("resolves an unexpanded internal page via its bare id", async () => {
    mockFind([{ id: 7, slug: "nutrition" }]);

    const result = await resolveNavLinks([
      { id: "a", label: "Nutrition", type: "internal", page: 7 },
    ]);

    expect(result).toEqual([
      { key: "a", label: "Nutrition", href: "/nutrition", openInNewTab: false },
    ]);
  });

  // Regression: bare ids used to be resolved one query per link. All of them
  // must now resolve in a single batched `in` query.
  it("batches bare ids into one query", async () => {
    const find = mockFind([
      { id: 7, slug: "nutrition" },
      { id: 8, slug: "about" },
      { id: 9, slug: "contact" },
    ]);

    await resolveNavLinks([
      { id: "a", label: "Nutrition", type: "internal", page: 7 },
      { id: "b", label: "About", type: "internal", page: 8 },
      { id: "c", label: "Contact", type: "internal", page: 9 },
    ]);

    expect(find).toHaveBeenCalledTimes(1);
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "pages",
        draft: false,
        where: {
          id: { in: [7, 8, 9] },
          _status: { equals: "published" },
        },
      }),
    );
  });

  // Fully expanded relationships need no lookup at all — the depth-1 read has
  // already done the work, so an extra query here would be pure overhead.
  it("issues no query when every page is already expanded", async () => {
    const result = await resolveNavLinks([
      {
        id: "a",
        label: "About",
        type: "internal",
        page: populatedPage("about"),
      },
    ]);

    expect(result).toHaveLength(1);
    expect(mockedGetPayload).not.toHaveBeenCalled();
  });

  it("resolves an external link to its URL", async () => {
    const result = await resolveNavLinks([
      {
        id: "a",
        label: "Instagram",
        type: "external",
        url: "https://instagram.com/kore",
        openInNewTab: true,
      },
    ]);

    expect(result).toEqual([
      {
        key: "a",
        label: "Instagram",
        href: "https://instagram.com/kore",
        openInNewTab: true,
      },
    ]);
  });

  // The footer used to emit `href="#"` here. A dead anchor is worse than no
  // link: it still registers as navigation, so the item is dropped instead.
  it("drops an internal link whose page cannot be resolved", async () => {
    mockFind([]);

    const result = await resolveNavLinks([
      { id: "a", label: "Drafts Only", type: "internal", page: 99 },
      {
        id: "b",
        label: "About",
        type: "internal",
        page: populatedPage("about"),
      },
    ]);

    expect(result.map((item) => item.label)).toEqual(["About"]);
    expect(result.some((item) => item.href === "#")).toBe(false);
  });

  it("drops an internal link with no page selected", async () => {
    const result = await resolveNavLinks([
      { id: "a", label: "Broken", type: "internal", page: null },
    ]);

    expect(result).toEqual([]);
  });

  it("drops an external link with a blank URL", async () => {
    const result = await resolveNavLinks([
      { id: "a", label: "Broken", type: "external", url: "  " },
    ]);

    expect(result).toEqual([]);
  });

  it("handles a missing nav array", async () => {
    await expect(resolveNavLinks(undefined)).resolves.toEqual([]);
    await expect(resolveNavLinks(null)).resolves.toEqual([]);
  });

  // Order is authored in the CMS, so mixed link types must survive in place.
  it("preserves the authored order across mixed link types", async () => {
    mockFind([{ id: 7, slug: "nutrition" }]);

    const result = await resolveNavLinks([
      {
        id: "a",
        label: "About",
        type: "internal",
        page: populatedPage("about"),
      },
      {
        id: "b",
        label: "Instagram",
        type: "external",
        url: "https://instagram.com/kore",
      },
      { id: "c", label: "Nutrition", type: "internal", page: 7 },
    ]);

    expect(result.map((item) => item.href)).toEqual([
      "/about",
      "https://instagram.com/kore",
      "/nutrition",
    ]);
  });
});
