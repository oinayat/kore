import { cn } from "@/lib/utils";

type PageAtmosphereProps = {
  /** Extra classes for the positioning wrapper. */
  className?: string;
};

/**
 * Atmospheric background wash for interior page headers: two soft brand glows
 * clipped to a fixed band across the top of the page.
 *
 * Presentation-only. The parent must be `relative`; render this before the
 * content so the glow sits behind it. Extracted into one component so the
 * interior look cannot drift — the same markup was previously copy-pasted into
 * each route.
 */
export function PageAtmosphere({ className }: PageAtmosphereProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-140 overflow-hidden",
        className,
      )}
      aria-hidden="true"
    >
      <div className="absolute -top-48 right-[-10%] h-140 w-140 rounded-full bg-primary/10 blur-[160px]" />
      <div className="absolute bottom-[-20%] left-[-10%] h-120 w-120 rounded-full bg-muted blur-[120px]" />
    </div>
  );
}
