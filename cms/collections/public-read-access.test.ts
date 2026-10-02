import { describe, expect, it } from "vitest";

import { publicRead } from "../access";
import { NutritionGuides } from "./NutritionGuides";
import { Programmes } from "./Programmes";

/**
 * Both collections enable drafts, so `read` must return a constraint rather
 * than `true`. Returning `true` would let anonymous REST/GraphQL reads reach
 * never-published documents, since Payload merges that answer straight into
 * the query. This asserts the shared `publicRead` helper is actually wired up
 * rather than a permissive stand-in.
 */
const DRAFTS_ENABLED = [NutritionGuides, Programmes];

describe("public content collections use publicRead", () => {
  DRAFTS_ENABLED.forEach((collection) => {
    it(`${collection.slug} delegates read to publicRead`, () => {
      expect(collection.access?.read).toBe(publicRead);
    });
  });

  it("constrains anonymous reads to published documents", () => {
    expect(publicRead({ req: { user: null } } as never)).toEqual({
      _status: { equals: "published" },
    });
  });

  it("lets staff read drafts and published documents alike", () => {
    expect(publicRead({ req: { user: { role: "admin" } } } as never)).toBe(
      true,
    );
    expect(publicRead({ req: { user: { role: "coach" } } } as never)).toBe(
      true,
    );
  });

  it("still constrains signed-in customers to published documents", () => {
    expect(
      publicRead({ req: { user: { role: "customer" } } } as never),
    ).toEqual({
      _status: { equals: "published" },
    });
  });
});
