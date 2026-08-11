import type { Field } from "payload";

/**
 * Reusable nav-item field set (label + internal page or external URL +
 * new-tab toggle) used as array sub-fields by nav-style globals (Header,
 * Footer). Distinct from `link.ts`, which is a single CTA group field used
 * by content blocks (Hero, CTABanner). Shared here to keep the identical
 * Header/Footer nav-item shape from drifting out of sync.
 */
export const navLinkFields: Field[] = [
  {
    name: "label",
    type: "text",
    required: true,
    admin: {
      description: "The visible link text.",
    },
  },
  {
    name: "type",
    type: "select",
    required: true,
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
    validate: (
      value: unknown,
      options: { siblingData?: Record<string, unknown> },
    ) =>
      options.siblingData?.type === "internal" && !value
        ? "Select a page for internal links."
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
  {
    name: "openInNewTab",
    type: "checkbox",
    defaultValue: false,
    admin: {
      description: "Open the link in a new browser tab.",
    },
  },
];
