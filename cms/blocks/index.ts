import type { Block } from "payload";
import { Hero } from "./Hero";
import { RichTextBlock } from "./RichText";
import { ImageWithText } from "./ImageWithText";
import { ProgrammeGrid } from "./ProgrammeGrid";
import { NutritionGuideGrid } from "./NutritionGuideGrid";
import { Nutrition } from "./Nutrition";
import { TestimonialGrid } from "./TestimonialGrid";
import { FaqAccordion } from "./FaqAccordion";
import { CTABanner } from "./CTABanner";
import { ContactForm } from "./ContactForm";

/**
 * The complete set of blocks available to the `Pages.layout` page builder.
 * NutritionGuideGrid and ContactForm are now included — their backing
 * collections (nutrition-guides, enquiries) exist as of Phase 5 Items 3 & 4.
 */
export const blocks: Block[] = [
  Hero,
  RichTextBlock,
  ImageWithText,
  ProgrammeGrid,
  NutritionGuideGrid,
  Nutrition,
  TestimonialGrid,
  FaqAccordion,
  CTABanner,
  ContactForm,
];
