import type { Metadata } from "next";

import { Reveal } from "@/components/reveal";
import { ProgrammeGridClient } from "@/features/programmes/components/programme-grid-client";
import { toProgrammeCardData } from "@/features/programmes/lib/programme-presentation";
import { getPublishedProgrammes } from "@/features/programmes/queries";

// Programmes are CMS-managed; always render the latest published content.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Training Programmes",
  description:
    "Structured fitness programmes written by a certified coach — strength, fat loss, mobility and home training, delivered with video guidance and progress tracking.",
};

/**
 * Public programme listing.
 *
 * Presentation is deliberately identical to the homepage programme grid: this
 * page maps CMS docs through the shared `toProgrammeCardData` presentation
 * mapper and renders the same `ProgrammeGridClient` (category filter + empty
 * state), so the two surfaces cannot drift apart.
 */
export default async function ProgrammesPage() {
  const programmes = await getPublishedProgrammes();
  const programmeCards = programmes.map(toProgrammeCardData);

  return (
    <div className="relative">
      {/* Atmospheric background, matching the homepage hero treatment. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-120 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-48 right-[-10%] h-140 w-140 rounded-full bg-primary/10 blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-120 w-120 rounded-full bg-muted blur-[120px]" />
      </div>

      <section className="relative py-22">
        <div className="container mx-auto px-4 md:px-6">
          <Reveal>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-background/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-foreground/80 backdrop-blur">
              <span
                className="size-1.5 animate-pulse rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>The full catalogue</span>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="mt-7 max-w-4xl text-[clamp(2.9rem,7.2vw,5.6rem)] font-black uppercase leading-[0.92] tracking-[-0.02em]">
              Find your <span className="text-primary">programme</span>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              Every programme is written by a certified coach, structured for
              real progress, and delivered with video guidance, nutrition
              targets and weekly check-ins.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="relative pb-24 md:pb-32">
        <div className="container mx-auto px-4 md:px-6">
          <ProgrammeGridClient programmes={programmeCards} />
        </div>
      </section>
    </div>
  );
}
