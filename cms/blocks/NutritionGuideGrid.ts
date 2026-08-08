import type { Block } from "payload";

/**
 * A grid of nutrition guides pulled live from the `nutrition-guides`
 * collection. Mirrors ProgrammeGrid — no content duplication in the page.
 */
export const NutritionGuideGrid: Block = {
  slug: "nutritionGuideGrid",
  interfaceName: "NutritionGuideGridBlock",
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
          "Maximum number of guides to show (blank = default 10). Enable featured-only to show pinned guides.",
      },
    },
    {
      name: "featuredOnly",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Only show guides marked as featured.",
      },
    },
  ],
};
