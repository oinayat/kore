import "server-only";

import { isDemoMode } from "./flag";

/**
 * The single chokepoint for every mutating Server Action that does not go
 * through Payload (Payload writes are locked down separately by the
 * `demoMode` plugin's `beforeOperation` hooks). Stripe checkout, Resend email
 * and Mux uploads never touch Payload — without this wrapper they would run
 * for real in a demo.
 *
 * Wraps an action core so that, in demo mode, it returns a friendly structured
 * result instead of throwing — the visitor completes the form, client
 * validation runs, the action fires, and the UI shows a "not saved in demo"
 * message rather than a broken app.
 *
 * Every exported mutating Server Action in this repo must be wrapped (or
 * explicitly allowlisted). `lib/demo/mutation-convention.test.ts` enforces
 * that convention in CI.
 */
export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: string; demo?: boolean };

/** Marker property set on every `mutation()`-wrapped function. */
export const DEMO_MUTATION_MARKER = "__koreDemoMutation";

export function mutation<TArgs extends unknown[], TResult>(
  name: string,
  fn: (...args: TArgs) => Promise<TResult>,
): ((...args: TArgs) => Promise<ActionResult<TResult>>) & {
  [DEMO_MUTATION_MARKER]: string;
} {
  const wrapped = async (...args: TArgs): Promise<ActionResult<TResult>> => {
    if (isDemoMode()) {
      return {
        ok: false,
        demo: true,
        error: `Demo mode: "${name}" was not saved.`,
      };
    }

    try {
      return { ok: true, data: await fn(...args) };
    } catch {
      // Never leak stack traces or internals to the client.
      return { ok: false, error: "Something went wrong. Please try again." };
    }
  };

  return Object.assign(wrapped, { [DEMO_MUTATION_MARKER]: name });
}
