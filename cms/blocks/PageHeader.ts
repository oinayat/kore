import type { Block } from "payload";
import { link } from "./fields/link";

/**
 * Compact interior page header — the non-home counterpart to the landing
 * `Hero`.
 *
 * Renders a breadcrumb, an eyebrow, a display heading (with an optional accent
 * word), a lead paragraph and an optional call-to-action, at a scale suited to
 * library, legal and information pages. It deliberately carries none of the
 * Hero's homepage furniture (stats, trust bar, background grid), so adding it
 * to a content page does not make that page look like the homepage.
 */
export const PageHeader: Block = {
  slug: "pageHeader",
  interfaceName: "PageHeaderBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      admin: {
        description:
          'Optional small label above the heading, e.g. "About" or "Legal".',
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
      name: "lead",
      type: "textarea",
      admin: {
        description: "Optional intro paragraph shown under the heading.",
      },
    },
    {
      name: "showBreadcrumb",
      type: "checkbox",
      label: "Show breadcrumb",
      defaultValue: true,
      admin: {
        description:
          'Show a "Home / <heading>" breadcrumb above the heading. Uncheck for a page that sits outside the main navigation hierarchy.',
      },
    },
    link,
  ],
};
