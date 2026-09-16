import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  admin: {
    useAsTitle: "name",
    group: "Content",
    description:
      "Client testimonials shown on the site. Mark as Featured to highlight them in the testimonials grid.",
  },
  access: {
    read: () => true,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      admin: {
        description: "Client's name, e.g. 'Sarah M.'.",
      },
    },
    {
      name: "role",
      type: "text",
      admin: {
        description:
          "Optional descriptor shown under the name, e.g. 'Programme member since 2024'.",
      },
    },
    {
      name: "content",
      type: "textarea",
      required: true,
      admin: {
        description: "The testimonial quote in the client's own words.",
      },
    },
    {
      name: "imageUrl",
      type: "text",
      label: "Image URL",
      admin: {
        description:
          "Optional external image URL rendered in the testimonials grid (seed data uses randomuser.me portraits). Leave empty to fall back to the client's initials.",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Optional client photo shown alongside the testimonial.",
      },
    },
    {
      name: "featured",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description:
          "Tick to feature this testimonial prominently in the testimonials grid block.",
      },
    },
  ],
};
