import type { Block } from "payload";

/**
 * A rich text content block rendered with the site's prose typography.
 */
export const RichTextBlock: Block = {
  slug: "richText",
  interfaceName: "RichTextBox",
  fields: [
    {
      name: "content",
      type: "richText",
      required: true,
    },
  ],
};
