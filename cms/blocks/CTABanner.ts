import type { Block } from "payload";
import { link } from "./fields/link";

/**
 * A full-width call-to-action banner with a heading, description, and a
 * single action link.
 */
export const CTABanner: Block = {
  slug: "ctaBanner",
  interfaceName: "CTABannerBlock",
  fields: [
    {
      name: "heading",
      type: "text",
      required: true,
    },
    {
      name: "accentWord",
      type: "text",
      admin: {
        description: "Optional word to highlight in the heading.",
      },
    },
    {
      name: "description",
      type: "text",
    },
    link,
  ],
};
