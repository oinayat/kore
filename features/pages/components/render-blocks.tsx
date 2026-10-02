import type { Page } from "@/payload-types";

import { ContactForm } from "./blocks/contact-form";
import CTABanner from "./blocks/cta-banner";
import FaqAccordion from "./blocks/faq-accordion";
import Hero from "./blocks/hero";
import ImageWithText from "./blocks/image-with-text";
import Marquee from "./blocks/marquee";
import Nutrition from "./blocks/nutrition";
import NutritionGuideGrid from "./blocks/nutrition-guide-grid";
import Outcomes from "./blocks/outcomes";
import PageHeader from "./blocks/page-header";
import ProgrammeGrid from "./blocks/programme-grid";
import RichText from "./blocks/rich-text";
import TestimonialGrid from "./blocks/testimonial-grid";
import YoutubeGrid from "./blocks/youtube-grid";

type RenderBlocksProps = {
  layout?: Page["layout"] | null;
};

/** Renders each block in a page's layout, dispatching on blockType. */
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
          case "pageHeader":
            return <PageHeader key={block.id ?? index} block={block} />;
          case "marquee":
            return <Marquee key={block.id ?? index} block={block} />;
          case "richText":
            return <RichText key={block.id ?? index} block={block} />;
          case "imageWithText":
            return <ImageWithText key={block.id ?? index} block={block} />;
          case "programmeGrid":
            return <ProgrammeGrid key={block.id ?? index} block={block} />;
          case "outcomes":
            return <Outcomes key={block.id ?? index} block={block} />;
          case "nutritionGuideGrid":
            return <NutritionGuideGrid key={block.id ?? index} block={block} />;
          case "nutrition":
            return <Nutrition key={block.id ?? index} block={block} />;
          case "testimonialGrid":
            return <TestimonialGrid key={block.id ?? index} block={block} />;
          case "faqAccordion":
            return <FaqAccordion key={block.id ?? index} block={block} />;
          case "ctaBanner":
            return <CTABanner key={block.id ?? index} block={block} />;
          case "contactForm":
            return <ContactForm key={block.id ?? index} block={block} />;
          case "youtubeGrid":
            return <YoutubeGrid key={block.id ?? index} block={block} />;
          default:
            return null;
        }
      })}
    </>
  );
}
