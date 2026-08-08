import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

/**
 * Booking and contact enquiries submitted via the ContactForm block.
 * Public create (no auth required — anyone can enquire).
 * Admin/coach-only read and update — enquiries are reviewed in the admin
 * panel and followed up via email (no live-chat feature).
 */
export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  admin: {
    useAsTitle: "name",
    group: "Commerce",
    defaultColumns: ["name", "email", "status", "createdAt"],
    description:
      "Booking and contact enquiries submitted from the public website. Follow up via email.",
  },
  access: {
    read: isAdminOrCoach,
    create: () => true,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "email",
      type: "email",
      required: true,
    },
    {
      name: "phone",
      type: "text",
      admin: {
        description: "Optional contact phone number.",
      },
    },
    {
      name: "message",
      type: "textarea",
      required: true,
      admin: {
        description: "The enquiry message from the visitor.",
      },
    },
    {
      name: "interestedIn",
      type: "relationship",
      relationTo: "programmes",
      admin: {
        description: "Programme the visitor expressed interest in, if any.",
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      admin: {
        position: "sidebar",
        description: "Track follow-up progress.",
      },
      options: [
        { label: "New", value: "new" },
        { label: "Contacted", value: "contacted" },
        { label: "Closed", value: "closed" },
      ],
    },
  ],
  timestamps: true,
};
