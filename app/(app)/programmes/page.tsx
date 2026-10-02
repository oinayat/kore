import type { Metadata } from "next";

import { PageAtmosphere } from "@/components/page-atmosphere";
import { PageIntro } from "@/components/page-intro";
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
      <PageAtmosphere />

      <section className="relative">
        <div className="container-kore relative section-y">
          <PageIntro
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Programmes" }]}
            eyebrow="The full catalogue"
            heading="Find your programme"
            accent="programme"
            lead="Every programme is written by a certified coach, structured for real progress, and delivered with video guidance, nutrition targets and weekly check-ins."
          />
        </div>
      </section>

      <section className="relative pb-24 md:pb-32">
        <div className="container-kore">
          <ProgrammeGridClient programmes={programmeCards} />
        </div>
      </section>
    </div>
  );
}
