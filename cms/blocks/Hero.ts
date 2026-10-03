import type { Block } from "payload";
import { link } from "./fields/link";

/**
 * Full-width hero section with optional background image and a single
 * call-to-action link.
 *
 * The eyebrow label is admin-editable; the stat figures below the heading are
 * deliberately hardcoded in `hero-stats.tsx` — they are Kore's published
 * outcome numbers, not per-page content.
 */
export const Hero: Block = {
  slug: "hero",
  interfaceName: "HeroBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      admin: {
        description:
          'Small pill label above the heading, e.g. "Built for better results".',
      },
    },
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
