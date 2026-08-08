import type { Field } from "payload";

/**
 * Reusable link group (label + internal page or external URL) used by blocks
 * that render a call-to-action (Hero, CTABanner). Shared rather than inlined
 * to keep the duplicated link shape consistent across block configs.
 */
export const link: Field = {
  name: "link",
  type: "group",
  label: "Link",
  fields: [
    {
      name: "label",
      type: "text",
      admin: {
        description: "The button or link text.",
      },
    },
    {
      name: "type",
      type: "select",
      defaultValue: "internal",
      options: [
        { label: "Internal page", value: "internal" },
        { label: "External URL", value: "external" },
      ],
    },
    {
      name: "page",
      type: "relationship",
      relationTo: "pages",
      admin: {
        description: "The page to link to (internal links only).",
        condition: (_data, siblingData) => siblingData?.type === "internal",
      },
    },
    {
      name: "url",
      type: "text",
      admin: {
        description:
          "Full external URL, e.g. https://example.com (external links only).",
        condition: (_data, siblingData) => siblingData?.type === "external",
      },
    },
  ],
};
