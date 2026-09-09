import type { FaqAccordionBlock } from "@/payload-types";

import { getPublishedFaqs, resolveHref } from "../../lib/pages";
import { FaqAccordionClient } from "./faq-accordion-client";

type FaqAccordionProps = {
  block: FaqAccordionBlock;
};

/**
 * A collapsible FAQ section pulled live from the `faqs` collection. Matches
 * the reference Kore FAQ design: a single-open accordion with a rotating
 * plus-icon badge and a two-line heading with an accented word.
 *
 * This server component fetches the FAQs (and resolves the optional support
 * link) then hands the presentation work to `FaqAccordionClient`, which owns
 * the interactive single-open state and expand animation.
 */
export default async function FaqAccordion({ block }: FaqAccordionProps) {
  const faqs = await getPublishedFaqs();

  if (faqs.length === 0) {
    return null;
  }

  const supportHref = await resolveHref(block.link);

  return (
    <FaqAccordionClient
      faqs={faqs}
      eyebrow={block.eyebrow}
      heading={block.heading}
      accent={block.accentWord}
      supportHref={supportHref}
      supportLabel={block.link?.label}
    />
  );
}
