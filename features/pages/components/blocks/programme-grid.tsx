import type { ProgrammeGridBlock } from "@/payload-types";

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
        <ProgrammeGridClient
          programmes={programmeCards}
          heading={block.heading}
          accent={block.accentWord}
        />
      </div>
    </section>
  );
}
