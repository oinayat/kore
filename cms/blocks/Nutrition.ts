import type { Block } from "payload";

/**
 * A nutrition editorial split-section: an image with a floating "today's
 * targets" stat card, a heading + intro, a grid of nutrition topic tiles, and
 * a "sample day" panel of example meals. Mirrors the reference Kore Nutrition
 * section as a self-contained, admin-managed page block (content lives in the
 * page, not a separate collection).
 */
export const Nutrition: Block = {
  slug: "nutrition",
  interfaceName: "NutritionBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      defaultValue: "Nutrition guidance",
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
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Nutrition editorial image (portrait crop).",
      },
    },
    {
      name: "imageAlt",
      type: "text",
      admin: {
        description: "Accessible description of the nutrition image.",
      },
    },
    {
      name: "targetsLabel",
      type: "text",
      defaultValue: "Today's targets",
    },
    {
      name: "targetsMeta",
      type: "text",
      defaultValue: "Set by coach",
    },
    {
      name: "targets",
      type: "array",
      label: "Macro targets",
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: "label", type: "text", required: true },
        { name: "value", type: "text", required: true },
        {
          name: "percent",
          type: "number",
          min: 0,
          max: 100,
          defaultValue: 0,
          admin: {
            description: "Progress bar width (0-100).",
          },
        },
      ],
    },
    {
      name: "topics",
      type: "array",
      label: "Nutrition topics",
      minRows: 1,
      fields: [
        { name: "title", type: "text", required: true },
        { name: "description", type: "textarea" },
        {
          name: "icon",
          type: "select",
          defaultValue: "knife",
          options: [
            { label: "Meal prep (knife)", value: "knife" },
            { label: "Macros (bowl)", value: "bowl" },
            { label: "Hydration (drop)", value: "drop" },
            { label: "Pre-workout (flame)", value: "flame" },
            { label: "Recovery (orange)", value: "recovery" },
            { label: "Meal timing (timer)", value: "timer" },
            { label: "Balanced (bread)", value: "bread" },
            { label: "Snacks (egg)", value: "egg" },
          ],
        },
      ],
    },
    {
      name: "sampleLabel",
      type: "text",
      defaultValue: "A day on Kore",
    },
    {
      name: "sampleTitle",
      type: "text",
    },
    {
      name: "sampleIntro",
      type: "textarea",
    },
    {
      name: "sampleMeals",
      type: "array",
      label: "Sample day meals",
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: "time", type: "text", required: true },
        { name: "meal", type: "text", required: true },
        { name: "item", type: "text", required: true },
        { name: "macro", type: "text" },
      ],
    },
  ],
};
