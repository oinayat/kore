import type { Block } from "payload";
import { Hero } from "./Hero";
import { RichTextBlock } from "./RichText";
import { ImageWithText } from "./ImageWithText";
import { ProgrammeGrid } from "./ProgrammeGrid";
import { TestimonialGrid } from "./TestimonialGrid";
import { FaqAccordion } from "./FaqAccordion";
import { CTABanner } from "./CTABanner";

/**
 * The complete set of blocks available to the `Pages.layout` page builder.
 *
 * NOTE: `NutritionGuideGrid` and `ContactForm` are intentionally added in the
 * later Phase 5 items that create their backing collections (`NutritionGuides`
 * and `Enquiries` respectively), so the config always references only
 * collections that exist.
 */
export const blocks: Block[] = [
  Hero,
  RichTextBlock,
  ImageWithText,
  ProgrammeGrid,
  TestimonialGrid,
  FaqAccordion,
  CTABanner,
];
