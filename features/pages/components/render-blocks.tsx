import type { Page } from "@/payload-types";

import CTABanner from "./blocks/cta-banner";
import FaqAccordion from "./blocks/faq-accordion";
import Hero from "./blocks/hero";
import ImageWithText from "./blocks/image-with-text";
import ProgrammeGrid from "./blocks/programme-grid";
import RichText from "./blocks/rich-text";
import TestimonialGrid from "./blocks/testimonial-grid";

type RenderBlocksProps = {
  layout?: Page["layout"] | null;
};

/**
 * Renders each block in a page's `layout`, dispatching on `blockType`.
 * Server-rendered; data-driven blocks fetch their own content.
 *
 * NOTE: `NutritionGuideGrid` and `ContactForm` renderers are added in the
 * later Phase 5 items that introduce their backing collections.
 */
export default function RenderBlocks({ layout }: RenderBlocksProps) {
  if (!layout || layout.length === 0) {
    return null;
  }

  return (
    <>
      {layout.map((block, index) => {
        switch (block.blockType) {
          case "hero":
            return <Hero key={block.id ?? index} block={block} />;
          case "richText":
            return <RichText key={block.id ?? index} block={block} />;
          case "imageWithText":
            return <ImageWithText key={block.id ?? index} block={block} />;
          case "programmeGrid":
            return <ProgrammeGrid key={block.id ?? index} block={block} />;
          case "testimonialGrid":
            return <TestimonialGrid key={block.id ?? index} block={block} />;
          case "faqAccordion":
            return <FaqAccordion key={block.id ?? index} block={block} />;
          case "ctaBanner":
            return <CTABanner key={block.id ?? index} block={block} />;
          default:
            return null;
        }
      })}
    </>
  );
}
