import type { ReactNode } from "react";

import { Reveal } from "@/components/reveal";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Eyebrow } from "@/components/ui/eyebrow";
import { accentWord } from "@/lib/accent-word";
import { cn } from "@/lib/utils";

type PageIntroProps = {
  /** Optional breadcrumb trail rendered above everything else. */
  breadcrumb?: BreadcrumbItem[] | null;
  /** Optional pill label above the heading. */
  eyebrow?: string | null;
  heading: string;
  /** Optional word to highlight inside the heading. */
  accent?: string | null;
  /** Optional intro paragraph under the heading. */
  lead?: string | null;
  /**
   * Display scale of the heading:
   * - `display` — the landing `Hero`'s scale. The default for a page header
   *   that owns its own row.
   * - `compact` — one step down, for an intro that shares its row with other
   *   content (e.g. the programme sales page's purchase column).
   */
  size?: "display" | "compact";
  /** Extra content after the lead (e.g. a call-to-action row). */
  children?: ReactNode;
  className?: string;
};

/**
 * The interior page intro: breadcrumb, pill label, display heading (optional
 * accent word) and lead paragraph — left-aligned in the landing `Hero`'s
 * display language, without the Hero's stats/trust/visual furniture.
 *
 * Shared by the `pageHeader` CMS block and the code-driven detail routes
 * (`/nutrition/[slug]`) so CMS pages and hand-built pages read identically.
 * The measure is a left-aligned maximum, never `mx-auto`: an interior page
 * reads from the same left edge as the sections beneath it, so callers never
 * need to undo the alignment.
 */
export function PageIntro({
  breadcrumb,
  eyebrow,
  heading,
  accent,
  lead,
  size = "display",
  children,
  className,
}: PageIntroProps) {
  const isDisplay = size === "display";

  return (
    <div className={cn("max-w-4xl", className)}>
      {breadcrumb && breadcrumb.length > 0 && (
        <Reveal>
          <Breadcrumb items={breadcrumb} className="mb-7" />
        </Reveal>
      )}

      {eyebrow && (
        <Reveal delay={60}>
          <Eyebrow variant="pill">{eyebrow}</Eyebrow>
        </Reveal>
      )}

      <Reveal delay={90}>
        <h1
          className={cn(
            "font-black uppercase tracking-[-0.02em]",
            isDisplay
              ? "mt-7 text-[clamp(2.9rem,7.2vw,5.6rem)] leading-[0.92]"
              : "mt-6 text-[clamp(2.4rem,5.6vw,4.4rem)] leading-[0.94]",
          )}
        >
          {accentWord(heading, accent)}
        </h1>
      </Reveal>

      {lead && (
        <Reveal delay={180}>
          <p
            className={cn(
              "mt-7 text-lg leading-relaxed text-muted-foreground md:text-xl",
              isDisplay ? "max-w-xl" : "max-w-2xl",
            )}
          >
            {lead}
          </p>
        </Reveal>
      )}

      {children}
    </div>
  );
}
