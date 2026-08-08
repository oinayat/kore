import type { GlobalConfig } from "payload";
import { isAdminOrCoach } from "../access";

/**
 * Site-wide identity, contact, and social configuration.
 * A singleton (Global) that the coach edits in the admin panel to drive
 * branding/contact chrome across the public site without code changes.
 *
 * Access: read is public (needed by the frontend layout to render contact
 * and social chrome); write is restricted to admin/coach. Globals are
 * singletons with no `create`/`delete` operations in Payload, so only
 * `read` and `update` apply here.
 */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site Settings",
  admin: {
    group: "Site Settings",
    description: "Site-wide identity, contact details, and social links.",
  },
  access: {
    read: () => true,
    update: isAdminOrCoach,
  },
  fields: [
    {
      name: "siteName",
      type: "text",
      required: true,
      admin: {
        description:
          "The name of the coaching business, shown across the site.",
      },
    },
    {
      name: "tagline",
      type: "text",
      admin: {
        description: "A short tagline shown in the site header and meta.",
      },
    },
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "The site logo shown in the header and footer.",
      },
    },
    {
      name: "contactEmail",
      type: "email",
      admin: {
        description: "Public contact email for enquiries.",
      },
    },
    {
      name: "contactPhone",
      type: "text",
      admin: {
        description: "Public contact phone number.",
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
