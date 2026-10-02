import type { Block } from "payload";

import { link } from "./fields/link";

/**
 * A grid of testimonials pulled live from the `testimonials` collection.
 * Matches the reference Kore testimonials design: an eyebrow + two-line
 * heading (with an optional accent word on its own line), a card grid where
 * the first card spans two columns, and an optional volt "outcome" result
 * banner with a call-to-action link.
 */
export const TestimonialGrid: Block = {
  slug: "testimonialGrid",
  interfaceName: "TestimonialGridBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      defaultValue: "Member stories",
      admin: {
        description:
          'Small label shown above the heading, e.g. "Member stories".',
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
          "Optional word placed on its own line and highlighted in the heading.",
      },
    },
    {
      name: "limit",
      type: "number",
      min: 1,
      admin: {
        description:
          "Maximum number of testimonials to show (blank = default 8).",
      },
    },
    {
      name: "featuredOnly",
      type: "checkbox",
      label: "Featured only",
      defaultValue: false,
      admin: {
        description: "Only show testimonials marked as featured.",
      },
    },
    {
      name: "resultLabel",
      type: "text",
      defaultValue: "The Kore outcome",
      admin: {
        description:
          'Small label above the result stat, e.g. "The Kore outcome".',
      },
    },
    {
      name: "resultTitle",
      type: "text",
      defaultValue: "92% of members hit their goal within 12 weeks",
      admin: {
        description:
          'The bold outcome stat shown in the volt banner, e.g. "92% of members hit their goal within 12 weeks".',
      },
    },
    link,
  ],
};
