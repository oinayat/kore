import type { GlobalConfig } from "payload";
import { isAdminOrCoach } from "../access";

/**
 * Site footer configuration: footer navigation, copyright text, and social
 * links. Mirrors the `Header` nav-item shape so the frontend renders both
 * consistently.
 *
 * Access: read is public (the frontend footer fetches nav/social data to
 * render links); write is restricted to admin/coach. Globals are singletons
 * with no `create`/`delete` operations in Payload, so only `read` and
 * `update` apply here.
 */
export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  admin: {
    group: "Site Settings",
    description: "Footer navigation, copyright, and social links.",
  },
  access: {
    read: () => true,
    update: isAdminOrCoach,
  },
  fields: [
    {
      name: "navItems",
      type: "array",
      label: "Footer Navigation Items",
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
    {
      name: "copyrightText",
      type: "text",
      admin: {
        description: "Copyright line shown at the bottom of the footer.",
      },
    },
    {
      name: "socialLinks",
      type: "array",
      label: "Social Links",
      fields: [
        {
          name: "platform",
          type: "select",
          required: true,
          options: [
            { label: "Instagram", value: "instagram" },
            { label: "Facebook", value: "facebook" },
            { label: "X (Twitter)", value: "x" },
            { label: "YouTube", value: "youtube" },
            { label: "TikTok", value: "tiktok" },
            { label: "LinkedIn", value: "linkedin" },
            { label: "Other", value: "other" },
          ],
        },
        {
          name: "url",
          type: "text",
          required: true,
          admin: {
            description: "Full URL, e.g. https://instagram.com/yourcoach",
          },
        },
      ],
    },
  ],
};
