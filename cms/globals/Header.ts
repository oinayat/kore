import type { GlobalConfig } from "payload";
import { isAdminOrCoach } from "../access";

/**
 * Primary site navigation, managed by the coach via the admin panel.
 * Each nav item links to an internal `pages` document or an external URL.
 *
 * Access: read is public (the frontend header fetches nav data to render
 * links); write is restricted to admin/coach. Globals are singletons with
 * no `create`/`delete` operations in Payload, so only `read` and `update`
 * apply here.
 */
export const Header: GlobalConfig = {
  slug: "header",
  label: "Header",
  admin: {
    group: "Site Settings",
    description: "Primary navigation shown in the site header.",
  },
  access: {
    read: () => true,
    update: isAdminOrCoach,
  },
  fields: [
    {
      name: "navItems",
      type: "array",
      label: "Navigation Items",
      fields: [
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
      ],
    },
  ],
};
