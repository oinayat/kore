import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type EyebrowProps = {
  children: ReactNode;
  /** Center the eyebrow (adds `justify-center` for centered headings). */
  align?: "center" | "left";
  /**
   * - `default` — the stock `eyebrow` utility look (11px, weight 600, wide
   *   tracking, `--primary`), used for centered section headings.
   * - `compact` — a denser variant (12px, weight 700, tighter tracking) used
   *   for left-aligned labels like the programme grid header.
   * - `pill` — the landing pill (bordered, blurred, `--foreground` tone) with a
   *   pulsing `--primary` dot, used above a display heading on the landing
   *   `Hero`.
   */
  variant?: "default" | "compact" | "pill";
  className?: string;
};

/**
 * Small uppercase label rendered above a section heading, using the shared
 * `eyebrow` utility from `globals.css` (a leading rule + `--primary` tone).
 * A named component (rather than raw `<div className="eyebrow">`) so the
 * pattern is reused consistently across page blocks, with the denser
 * programme-grid label exposed as a named `compact` variant and the landing
 * pill as `pill`.
 *
 * The `pill` variant draws its own chrome (border, blur, dot) instead of the
 * utility's leading rule, so it opts out of `eyebrow` rather than overriding it.
 */
export function Eyebrow({
  children,
  align = "left",
  variant = "default",
  className,
}: EyebrowProps) {
  const isPill = variant === "pill";

  return (
    <div
      className={cn(
        !isPill && "eyebrow",
        variant === "compact" && "text-xs font-bold tracking-[0.18em]",
        isPill &&
          "inline-flex items-center gap-2.5 rounded-full border border-border bg-background/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-foreground/80 backdrop-blur",
        align === "center" && "justify-center",
        className,
      )}
    >
      {isPill && (
        <span
          className="size-1.5 animate-pulse rounded-full bg-primary"
          aria-hidden="true"
        />
      )}

      {children}
    </div>
  );
}
