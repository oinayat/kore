import type { Block } from "payload";

/**
 * A grid of programmes pulled live from the `programmes` collection rather
 * than duplicating content in the page.
 */
export const ProgrammeGrid: Block = {
  slug: "programmeGrid",
  interfaceName: "ProgrammeGridBlock",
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
        description: "Maximum number of programmes to show (blank = default).",
      },
    },
  ],
};
