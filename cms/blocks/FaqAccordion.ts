import type { Block } from "payload";

import { link } from "./fields/link";

/**
 * A collapsible FAQ section pulled live from the `faqs` collection.
 *
 * Matches the reference Kore FAQ design: an eyebrow + two-line heading (with
 * an optional accent word on its own line), a single-open accordion with a
 * rotating plus-icon badge, and an optional "still have questions" support
 * link. Content stays admin-driven via the block fields.
 */
export const FaqAccordion: Block = {
  slug: "faqAccordion",
  interfaceName: "FaqAccordionBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      defaultValue: "Questions",
      admin: {
        description: 'Small label shown above the heading, e.g. "Questions".',
      },
    },
    {
      name: "heading",
      type: "text",
    },
    {
      name: "accentWord",
      type: "text",
      admin: {
        description:
          "Optional word placed on its own line and highlighted (italic) in the heading.",
      },
    },
    link,
  ],
};
