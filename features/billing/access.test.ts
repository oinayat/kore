import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPayload } from "payload";

import type { Programme } from "@/payload-types";
import { getPurchasedProgrammes, hasProgrammeAccess } from "./access";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@payload-config", () => ({ default: {} }));

const mockedGetPayload = vi.mocked(getPayload);

const programme = {
  id: 5,
  title: "12-Week Strength",
  slug: "12-week-strength",
} as unknown as Programme;

/**
 * Configures the mocked Payload client so `find` returns the given docs, and
 * returns the `find` mock for asserting the query shape.
 */
function mockPayloadFind(docs: unknown[]) {
  const find = vi.fn().mockResolvedValue({ docs });
  mockedGetPayload.mockResolvedValue({ find } as never);
  return find;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getPurchasedProgrammes", () => {
  it("queries completed purchases scoped to the user", async () => {
    const find = mockPayloadFind([{ programme }]);

    await getPurchasedProgrammes(42);

    expect(find).toHaveBeenCalledWith({
      collection: "purchases",
      overrideAccess: true,
      depth: 1,
      sort: "-createdAt",
      where: {
        and: [{ user: { equals: 42 } }, { status: { equals: "completed" } }],
      },
    });
  });

  it("returns the programmes from the user's completed purchases", async () => {
    mockPayloadFind([{ programme }]);
    await expect(getPurchasedProgrammes(42)).resolves.toEqual([programme]);
  });

  it("drops purchases without an attached programme object", async () => {
    mockPayloadFind([{ programme }, { programme: null }, { programme: 7 }]);
    await expect(getPurchasedProgrammes(42)).resolves.toEqual([programme]);
  });
});

describe("hasProgrammeAccess", () => {
  it("returns true when a completed purchase exists for the user and programme", async () => {
    mockPayloadFind([{ programme }]);
    await expect(hasProgrammeAccess(42, 5)).resolves.toBe(true);
  });

  it("queries only one matching completed purchase with the expected filter", async () => {
    const find = mockPayloadFind([{ programme }]);

    await hasProgrammeAccess(42, 5);

    expect(find).toHaveBeenCalledWith({
      collection: "purchases",
      overrideAccess: true,
      limit: 1,
      where: {
        and: [
          { user: { equals: 42 } },
          { programme: { equals: 5 } },
          { status: { equals: "completed" } },
        ],
      },
    });
  });

  it("returns false when the user has no completed purchase", async () => {
    mockPayloadFind([]);
    await expect(hasProgrammeAccess(42, 5)).resolves.toBe(false);
  });
});
