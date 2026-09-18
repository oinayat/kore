import "server-only";

/**
 * Server-side demo-mode flag. THE enforcement flag.
 *
 * Read exclusively by server-side security layers:
 * - `cms/plugins/demo-mode.ts` — Payload data-layer lockdown.
 * - `lib/demo/action.ts` — the `mutation()` wrapper for Server Actions.
 * - Mutating route handlers (e.g. Mux uploads).
 *
 * Rules:
 * - Never import this module from a client component — `server-only` makes the
 *   build fail if you try, instead of silently shipping enforcement to the
 *   browser where it can be bypassed.
 * - Never enforce on `NEXT_PUBLIC_DEMO_MODE` — that flag is cosmetic only
 *   (banners, disabled-looking buttons) and is readable by anyone.
 *
 * Deliberately a function, not a const: tests need to toggle the flag by
 * mutating `process.env` between cases.
 *
 * Demo deployments (Phase 0): DEMO_MODE=true is only ever set on the dedicated
 * demo deployment, which points at its own Neon branch with a read-only
 * runtime DB role. Production must never set it.
 */
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}
