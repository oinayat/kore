import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { blocks } from "@/cms/blocks";

/**
 * Convention enforcement for the CMS block pipeline.
 *
 * A block is two halves keyed by the same `blockType`: a config registered in
 * `cms/blocks/index.ts` and a renderer wired into the switch in
 * `render-blocks.tsx`. The switch is typed exhaustive, so the compiler catches a
 * half-registered block as well — but only once `payload-types.ts` has been
 * regenerated. This test makes the mismatch fail even when the generated types
 * are stale, so CI complains instead of a visitor seeing a missing section.
 */
const DISPATCH_FILE = "features/pages/components/render-blocks.tsx";

const root = process.cwd();

/** Slugs wired into the `switch (block.blockType)` in the dispatch component. */
const dispatchedSlugs = (source: string): string[] => {
  const slugs: string[] = [];
  const re = /case\s+"(\w+)":/g;
  let match: RegExpExecArray | null;

  while ((match = re.exec(source)) !== null) {
    slugs.push(match[1] ?? "");
  }

  return slugs;
};

const registeredSlugs = blocks.map((block) => block.slug);

describe("CMS block convention", () => {
  const dispatched = dispatchedSlugs(
    readFileSync(path.join(root, DISPATCH_FILE), "utf8"),
  );

  for (const slug of registeredSlugs) {
    it(`"${slug}": registered block is wired into the dispatch switch`, () => {
      expect(
        dispatched,
        `Block "${slug}" is registered in cms/blocks/index.ts but has no case in ${DISPATCH_FILE}. Add a renderer under features/pages/components/blocks/ and wire it into the switch.`,
      ).toContain(slug);
    });
  }

  for (const slug of dispatched) {
    it(`"${slug}": dispatch case maps to a registered block`, () => {
      expect(
        registeredSlugs,
        `case "${slug}" in ${DISPATCH_FILE} has no matching block in cms/blocks/index.ts. Register the block or remove the dead case.`,
      ).toContain(slug);
    });
  }

  it("block slugs are unique", () => {
    expect(new Set(registeredSlugs).size).toBe(registeredSlugs.length);
  });
});
