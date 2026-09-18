import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Convention enforcement for the demo-mode `mutation()` chokepoint.
 *
 * Every exported Server Action in this repo is either wrapped in
 * `mutation(...)` (so demo mode returns a friendly structured "not saved"
 * result) or explicitly allowlisted below with a reason. This test makes CI
 * complain instead of a customer when someone adds a new action without the
 * wrapper.
 */
const ACTION_FILES = [
  "lib/auth/actions.ts",
  "features/billing/actions.ts",
  "features/enquiries/actions.ts",
  "features/programmes/actions.ts",
] as const;

/** Actions that never mutate application data, so they need no wrapper. */
const ALLOWED_UNWRAPPED = new Set([
  // Reads the session cookie, calls Payload `login` (auth op — not a data
  // write; sessions are exempt in the demoMode plugin) and redirects.
  "loginAction",
  // Clears the session cookie via Payload `logout` (auth op) and redirects.
  "logoutAction",
  // Starts a Stripe Checkout Session (external write, not Payload). In demo
  // mode it is blocked explicitly via DEMO_MODE + redirect in the action body
  // (a wrapper's structured result cannot express a form-action redirect).
  "checkoutAction",
]);

const root = process.cwd();

const exportedActionNames = (source: string): string[] => {
  const names: string[] = [];
  const re = /export\s+(?:async\s+)?function\s+(\w+)/g;
  let match: RegExpExecArray | null;

  while ((match = re.exec(source)) !== null) {
    names.push(match[1] ?? "");
  }

  return names;
};

describe("demo mutation convention", () => {
  for (const file of ACTION_FILES) {
    it(`${file}: every exported action is mutation()-wrapped or allowlisted`, () => {
      const source = readFileSync(path.join(root, file), "utf8");

      for (const name of exportedActionNames(source)) {
        if (ALLOWED_UNWRAPPED.has(name)) continue;
        // The action body must route through the mutation() chokepoint.
        expect(
          source.includes("mutation("),
          `"${name}" in ${file} is a mutating Server Action but is not wrapped in mutation(). Wrap its write core with mutation("<name>", ...) so demo mode returns a friendly "not saved" result instead of writing for real.`,
        ).toBe(true);
      }
    });
  }
});
