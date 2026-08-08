import type { Block } from "payload";

/**
 * A grid of testimonials pulled live from the `testimonials` collection.
 * Optionally limit to featured testimonials only.
 */
export const TestimonialGrid: Block = {
  slug: "testimonialGrid",
  interfaceName: "TestimonialGridBlock",
  fields: [
    {
      name: "heading",
      type: "text",
    },
    {
      name: "limit",
      type: "number",
      min: 1,
      admin: {
        description:
          "Maximum number of testimonials to show (blank = default).",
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
  ],
};
