import type { Block } from "payload";
import { CTABanner } from "./CTABanner";
import { ContactForm } from "./ContactForm";
import { FaqAccordion } from "./FaqAccordion";
import { Hero } from "./Hero";
import { ImageWithText } from "./ImageWithText";
import { Marquee } from "./Marquee";
import { Nutrition } from "./Nutrition";
import { NutritionGuideGrid } from "./NutritionGuideGrid";
import { Outcomes } from "./Outcomes";
import { PageHeader } from "./PageHeader";
import { ProgrammeGrid } from "./ProgrammeGrid";
import { RichTextBlock } from "./RichText";
import { TestimonialGrid } from "./TestimonialGrid";
import { YoutubeGrid } from "./YoutubeGrid";

/**
 * The complete set of blocks available to the `Pages.layout` page builder.
 * NutritionGuideGrid and ContactForm are now included — their backing
 * collections (nutrition-guides, enquiries) exist as of Phase 5 Items 3 & 4.
 */
export const blocks: Block[] = [
  Hero,
  PageHeader,
  RichTextBlock,
  ImageWithText,
  Marquee,
  ProgrammeGrid,
  NutritionGuideGrid,
  Nutrition,
  Outcomes,
  TestimonialGrid,
  FaqAccordion,
  CTABanner,
  ContactForm,
  YoutubeGrid,
];
