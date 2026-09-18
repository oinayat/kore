/**
 * Public-site demo banner. Rendered in flow at the very top of every page in
 * demo mode, above the sticky site header (never overlapping it) — it scrolls
 * away naturally. Server component — no client JS.
 *
 * COSMETIC ONLY: gated on NEXT_PUBLIC_DEMO_MODE, which is readable by anyone
 * and must never be used for enforcement. Enforcement lives server-side in
 * `lib/demo/flag.ts` (DEMO_MODE), the `mutation()` action wrapper and the
 * `demoMode` Payload plugin.
 */
export default function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;

  return (
    <div className="w-full border-b border-primary/30 bg-primary px-4 py-2 text-center">
      <p className="text-xs leading-relaxed text-primary-foreground">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">
          Demo mode
        </span>
        <span className="mx-2 opacity-50" aria-hidden="true">
          ·
        </span>
        Read-only preview — sign in with a seed account to explore. Saving,
        purchases and form submissions are disabled.
      </p>
    </div>
  );
}
