import type { ReactNode } from "react";

import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { accentHeading } from "@/lib/accent-heading";
import { accentWord } from "@/lib/accent-word";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string | null;
  heading?: string | null;
  accent?: string | null;
  /**
   * How the accent word is rendered inside the heading:
   * - `break`  — accent placed on its own line, italic `text-primary` (shared
   *   FAQ + testimonials look, via `accentHeading`).
   * - `inline` — accent highlighted inline in `text-primary` (via `accentWord`).
   */
  accentMode?: "break" | "inline";
  align?: "center" | "left";
  /** Extra classes forwarded to the wrapping `Reveal`. */
  className?: string;
  /** Optional extra content rendered inside the reveal (e.g. a subtitle). */
  children?: ReactNode;
};

/**
 * A reusable marketing section header: an `Eyebrow` label over a large black
 * uppercase display heading with an optional accent word, all inside a
 * scroll-triggered `Reveal`. Used by the FAQ and testimonials page blocks
 * (centered, break accent) and the programme grid (left-aligned, inline
 * accent), so the exact same look stays consistent across the site.
 */
export function SectionHeading({
  eyebrow,
  heading,
  accent,
  accentMode = "break",
  align = "center",
  className,
  children,
}: SectionHeadingProps) {
  const centered = align === "center";

  const renderHeading = (text: string, accentText?: string | null) =>
    accentMode === "inline"
      ? accentWord(text, accentText)
      : accentHeading(text, accentText);

  return (
    <Reveal
      className={cn("max-w-2xl", centered && "mx-auto text-center", className)}
    >
      {eyebrow && <Eyebrow align={align}>{eyebrow}</Eyebrow>}
      {heading && (
        <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.6rem)] font-black uppercase leading-[0.95] tracking-tight">
          {renderHeading(heading, accent)}
        </h2>
      )}
      {children}
    </Reveal>
  );
}
