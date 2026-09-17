import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPayload } from "payload";

import type { Programme } from "@/payload-types";
import { getAccessibleProgrammes, getOpenProgrammes } from "./queries";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@payload-config", () => ({ default: {} }));

const mockedGetPayload = vi.mocked(getPayload);

const paidProgramme = {
  id: 1,
  title: "12-Week Strength",
  slug: "12-week-strength",
  price: 14900,
} as unknown as Programme;

const openProgramme = {
  id: 2,
  title: "Mobility & Recovery Foundations",
  slug: "mobility-recovery-foundations",
  price: 0,
} as unknown as Programme;

/**
 * Configures the mocked Payload client so `find` returns per-collection docs,
 * and returns the `find` mock for asserting the queries issued.
 */
function mockFind(byCollection: Record<string, unknown[]>) {
  const find = vi.fn((options: { collection: string }) =>
    Promise.resolve({ docs: byCollection[options.collection] ?? [] }),
  );
  mockedGetPayload.mockResolvedValue({ find } as never);
  return find;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getOpenProgrammes", () => {
  it("returns published programmes with a zero price only", async () => {
    mockFind({ programmes: [openProgramme, paidProgramme] });

    await expect(getOpenProgrammes()).resolves.toEqual([openProgramme]);
  });
});

describe("getAccessibleProgrammes", () => {
  it("unions purchases and open programmes", async () => {
    mockFind({
      purchases: [{ programme: paidProgramme }],
      programmes: [openProgramme],
    });

    await expect(getAccessibleProgrammes(42)).resolves.toEqual([
      paidProgramme,
      openProgramme,
    ]);
  });

  it("deduplicates an open programme that also has a purchase record", async () => {
    mockFind({
      purchases: [{ programme: openProgramme }],
      programmes: [openProgramme],
    });

    await expect(getAccessibleProgrammes(42)).resolves.toEqual([openProgramme]);
  });

  it("excludes paid programmes the user has not purchased", async () => {
    mockFind({ purchases: [], programmes: [paidProgramme] });

    await expect(getAccessibleProgrammes(42)).resolves.toEqual([]);
  });
});
