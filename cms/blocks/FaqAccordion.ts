import type { Block } from "payload";

/**
 * A collapsible FAQ section pulled live from the `faqs` collection.
 */
export const FaqAccordion: Block = {
  slug: "faqAccordion",
  interfaceName: "FaqAccordionBlock",
  fields: [
    {
      name: "heading",
      type: "text",
    },
  ],
};
