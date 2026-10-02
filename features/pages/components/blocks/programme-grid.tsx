import type { ProgrammeGridBlock } from "@/payload-types";

import { Section } from "@/components/ui/section";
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
    <Section id="programmes">
      <ProgrammeGridClient
        programmes={programmeCards}
        heading={block.heading}
        accent={block.accentWord}
      />
    </Section>
  );
}
