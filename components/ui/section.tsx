import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionProps = {
  children: ReactNode;
  /** Anchor id, for nav links that point at a band (e.g. `#programmes`). */
  id?: string;
  /**
   * Band-level decorative layers (glows, background grids) rendered as direct
   * children of the `<section>`, before the width wrapper — so `inset-0` and
   * negative offsets measure against the band rather than the content column.
   * Must be `pointer-events-none` and `aria-hidden`.
   */
  decoration?: ReactNode;
  /**
   * Extra classes for the band itself — backgrounds, borders, `overflow-hidden`
   * for decorative layers. Width and vertical rhythm are not overridable here;
   * a block that needs a narrower column caps its own child instead.
   */
  className?: string;
};

/**
 * The one shell every page band renders inside.
 *
 * Owns the two things that used to be restated per block and had drifted apart:
 * the content width (Tailwind's `container`, centred with responsive gutters)
 * and the vertical rhythm. A change here moves every band on the site — which
 * is the point, so blocks should never re-type `container mx-auto px-*`.
 *
 * The band is `relative` so a block's decorative layers (glows, background
 * grids) can be absolutely positioned against it, and the width wrapper is
 * `relative` as well so content paints above those layers. The max width is
 * centred on the viewport; the content inside stays left-aligned.
 */
export function Section({ children, id, decoration, className }: SectionProps) {
  return (
    <section
      id={id}
      className={cn("relative scroll-mt-24 py-24 md:py-32", className)}
    >
      {decoration}

      <div className="container relative mx-auto px-4 md:px-6">{children}</div>
    </section>
  );
}
