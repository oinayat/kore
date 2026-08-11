import type { GlobalConfig } from "payload";
import { isAdminOrCoach } from "../access";
import { navLinkFields } from "../blocks/fields/nav-link-fields";

/**
 * Site footer configuration. Social links are sourced from `SiteSettings`
 * (single source of truth — avoids duplicate entry). The Programmes column
 * is populated live from the Programmes collection, not manually managed,
 * so publishing a new programme updates the footer automatically.
 */
export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  admin: {
    group: "Site Settings",
    description: "Footer content, navigation, and column settings.",
  },
  access: {
    read: () => true,
    update: isAdminOrCoach,
  },
  fields: [
    {
      name: "bio",
      type: "textarea",
      admin: {
        description:
          "Short description shown in the footer brand column (1–2 sentences).",
      },
    },
    {
      type: "collapsible",
      label: "Programmes Column",
      fields: [
        {
          name: "showProgrammesColumn",
          type: "checkbox",
          defaultValue: true,
          admin: {
            description: "Show a live list of published programmes.",
          },
        },
        {
          name: "programmesColumnTitle",
          type: "text",
          defaultValue: "Programmes",
        },
        {
          name: "programmesLimit",
          type: "number",
          defaultValue: 5,
          min: 1,
          max: 10,
          admin: {
            description: "Maximum number of programmes to list (newest first).",
          },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Explore Column",
      fields: [
        {
          name: "exploreColumnTitle",
          type: "text",
          defaultValue: "Explore",
        },
        {
          name: "navItems",
          type: "array",
          label: "Explore Links",
          fields: navLinkFields,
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
  ],
};
