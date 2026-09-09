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
   */
  variant?: "default" | "compact";
  className?: string;
};

/**
 * Small uppercase label rendered above a section heading, using the shared
 * `eyebrow` utility from `globals.css` (a leading rule + `--primary` tone).
 * A named component (rather than raw `<div className="eyebrow">`) so the
 * pattern is reused consistently across page blocks, with the denser
 * programme-grid label exposed as a named `compact` variant.
 */
export function Eyebrow({
  children,
  align = "left",
  variant = "default",
  className,
}: EyebrowProps) {
  return (
    <div
      className={cn(
        "eyebrow",
        variant === "compact" && "text-xs font-bold tracking-[0.18em]",
        align === "center" && "justify-center",
        className,
      )}
    >
      {children}
    </div>
  );
}
