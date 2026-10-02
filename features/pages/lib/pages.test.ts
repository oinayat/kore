import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPayload } from "payload";

import type { NutritionGuide } from "@/payload-types";

import { getPublishedNutritionGuideBySlug } from "./pages";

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
