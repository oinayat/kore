import type { Block } from "payload";

/**
 * A horizontal infinite-scroll marquee banner showing training themes
 * (e.g. "Strength training", "Fat loss & conditioning"). Each item is
 * separated by a lightning-bolt icon. Mirrors the reference Kore marquee
 * as a self-contained, admin-managed page block.
 */
export const Marquee: Block = {
  slug: "marquee",
  interfaceName: "MarqueeBlock",
  fields: [
    {
      name: "items",
      type: "array",
      label: "Marquee items",
      minRows: 1,
      fields: [{ name: "text", type: "text", required: true }],
    },
  ],
};
