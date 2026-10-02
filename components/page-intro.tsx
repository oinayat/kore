import type { ReactNode } from "react";

import { Reveal } from "@/components/reveal";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Eyebrow } from "@/components/ui/eyebrow";
import { accentWord } from "@/lib/accent-word";
import { cn } from "@/lib/utils";

type PageIntroProps = {
  /** Optional breadcrumb trail rendered above everything else. */
  breadcrumb?: BreadcrumbItem[] | null;
  /** Optional small label above the heading. */
  eyebrow?: string | null;
  heading: string;
  /** Optional word to highlight inside the heading. */
  accent?: string | null;
  /** Optional intro paragraph under the heading. */
  lead?: string | null;
  /** Extra content after the lead (e.g. a call-to-action row). */
  children?: ReactNode;
  className?: string;
};

/**
 * The interior page intro: breadcrumb, eyebrow, display heading (optional accent
 * word) and lead paragraph — at a scale suited to information pages, and
 * deliberately smaller than the landing `Hero` and without its stats/trust.
 *
 * Shared by the `pageHeader` CMS block and the code-driven detail routes
 * (`/nutrition/[slug]`) so CMS pages and hand-built pages read identically.
 */
export function PageIntro({
  breadcrumb,
  eyebrow,
  heading,
  accent,
  lead,
  children,
  className,
}: PageIntroProps) {
  return (
    <div className={cn("mx-auto max-w-3xl", className)}>
      {breadcrumb && breadcrumb.length > 0 && (
        <Reveal>
          <Breadcrumb items={breadcrumb} className="mb-7" />
        </Reveal>
      )}

      {eyebrow && (
        <Reveal delay={60}>
          <Eyebrow variant="compact">{eyebrow}</Eyebrow>
        </Reveal>
      )}

      <Reveal delay={90}>
        <h1 className="mt-5 text-[clamp(2.2rem,5.2vw,4rem)] font-black uppercase leading-[0.94] tracking-[-0.02em]">
          {accentWord(heading, accent)}
        </h1>
      </Reveal>

      {lead && (
        <Reveal delay={150}>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl">
            {lead}
          </p>
        </Reveal>
      )}

      {children}
    </div>
  );
}
