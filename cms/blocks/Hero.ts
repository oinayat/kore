import type { Block } from "payload";
import { link } from "./fields/link";

/**
 * Full-width hero section with optional background image and a single
 * call-to-action link.
 */
export const Hero: Block = {
  slug: "hero",
  interfaceName: "HeroBlock",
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
      name: "subtitle",
      type: "text",
    },
    link,
    {
      name: "backgroundImage",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Optional background image behind the hero content.",
      },
    },
  ],
};
