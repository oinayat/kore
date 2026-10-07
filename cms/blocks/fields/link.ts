import type { Field } from "payload";

/**
 * Reusable link group (label + internal page, app route, or external URL) used
 * by blocks that render a call-to-action (Hero, CTABanner). Shared rather than
 * inlined to keep the duplicated link shape consistent across block configs.
 *
 * `type: "route"` targets code-driven Next routes (e.g. /programmes) that have
 * no CMS Page to relate to; `resolveHref` in features/pages/lib/pages.ts maps
 * it to its href.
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
        { label: "Site route", value: "route" },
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
      validate: (
        value: unknown,
        options: { siblingData?: Record<string, unknown> },
      ) =>
        options.siblingData?.type === "internal" && !value
          ? "Select a page for internal links."
          : true,
    },
    {
      name: "route",
      type: "select",
      admin: {
        description:
          "A code-driven app route, e.g. /programmes or /dashboard. Pick from the list of known routes.",
        condition: (_data, siblingData) => siblingData?.type === "route",
      },
      options: [
        { label: "/programmes", value: "/programmes" },
        { label: "/dashboard", value: "/dashboard" },
        { label: "/login", value: "/login" },
        { label: "/signup", value: "/signup" },
      ],
      validate: (
        value: unknown,
        options: { siblingData?: Record<string, unknown> },
      ) =>
        options.siblingData?.type === "route" && !value
          ? "Select a site route for route links."
          : true,
    },
    {
      name: "url",
      type: "text",
      admin: {
        description:
          "Full external URL, e.g. https://example.com (external links only).",
        condition: (_data, siblingData) => siblingData?.type === "external",
      },
      validate: (
        value: unknown,
        options: { siblingData?: Record<string, unknown> },
      ) =>
        options.siblingData?.type === "external" && !value
          ? "Enter a URL for external links."
          : true,
    },
  ],
};
