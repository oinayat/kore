/**
 * Public-site demo banner. Fixed at the top of every page in demo mode.
 * Server component — no client JS.
 *
 * Kore-styled: uses the semantic primary tokens (identical oklch to the brand
 * volt), mono + uppercase, so it reads as part of the app's chrome.
 */
export default function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return null;

  return (
    <div className="fixed inset-x-0 top-0 z-60 w-full bg-primary px-4 py-1.5 text-center font-mono text-xs uppercase tracking-widest text-primary-foreground">
      This is a demo environment. Content is for preview only — purchases,
      sign-ups, and form submissions will not be processed.
    </div>
  );
}
