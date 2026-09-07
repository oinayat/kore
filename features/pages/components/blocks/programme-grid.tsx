import type { ProgrammeGridBlock } from "@/payload-types";

import { AccentHeading } from "@/components/accent-heading";
import { Reveal } from "@/components/reveal";
import { ProgrammeGridClient } from "@/features/programmes/components/programme-grid-client";
import { toProgrammeCardData } from "@/features/programmes/lib/programme-presentation";
import { getPublishedProgrammes } from "../../lib/pages";

type ProgrammeGridProps = {
  block: ProgrammeGridBlock;
};

export default async function ProgrammeGrid({ block }: ProgrammeGridProps) {
  const programmes = await getPublishedProgrammes(block.limit ?? undefined);

  if (programmes.length === 0) {
    return null;
  }

  const programmeCards = programmes.map(toProgrammeCardData);

  return (
    <section id="programmes" className="relative scroll-mt-24 py-24 md:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-volt">
              Training programmes
            </div>

            <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.6rem)] font-black uppercase leading-[0.95] tracking-tight">
              {block.heading ? (
                <AccentHeading accentWords={2}>{block.heading}</AccentHeading>
              ) : (
                <>
                  Find the programme
                  <br />
                  that fits <span className="italic text-volt">your life.</span>
                </>
              )}
            </h2>

            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
              Structured programmes designed for real progress, with clear
              training guidance and a plan you can actually follow.
            </p>
          </Reveal>
        </div>

        <div className="mt-10">
          <ProgrammeGridClient programmes={programmeCards} />
        </div>
      </div>
    </section>
  );
}
