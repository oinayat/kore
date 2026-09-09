import type { Block } from "payload";

import { link } from "./fields/link";

/**
 * A "Results you can measure" outcomes section: a sticky intro column
 * (eyebrow + heading with accent word, intro, a stat card, and a CTA link)
 * beside a staggered grid of outcome tiles (icon + number + title + desc),
 * with a movement-library tag strip across the bottom. Mirrors the reference
 * Kore Outcomes section as a self-contained, admin-managed page block.
 */
export const Outcomes: Block = {
  slug: "outcomes",
  interfaceName: "OutcomesBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      defaultValue: "Why Kore",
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
    {
      name: "intro",
      type: "textarea",
      admin: {
        description: "Short paragraph shown under the heading.",
      },
    },
    {
      name: "statValue",
      type: "text",
      admin: {
        description:
          'The bold stat number, e.g. "82". The % suffix is added automatically.',
      },
    },
    {
      name: "statLabel",
      type: "textarea",
      admin: {
        description: "Caption shown beneath the stat number.",
      },
    },
    link,
    {
      name: "outcomes",
      type: "array",
      label: "Outcomes",
      minRows: 1,
      fields: [
        { name: "title", type: "text", required: true },
        { name: "description", type: "textarea" },
        {
          name: "icon",
          type: "select",
          defaultValue: "dumbbell",
          options: [
            { label: "Dumbbell", value: "dumbbell" },
            { label: "Flame", value: "flame" },
            { label: "Footprints", value: "footprints" },
            { label: "Shield check", value: "shieldCheck" },
            { label: "Repeat", value: "repeat" },
            { label: "Timer", value: "timer" },
          ],
        },
      ],
    },
    {
      name: "libraryLabel",
      type: "text",
      defaultValue: "The Kore movement library",
    },
    {
      name: "exercises",
      type: "array",
      label: "Movement library exercises",
      fields: [{ name: "name", type: "text", required: true }],
    },
  ],
};
