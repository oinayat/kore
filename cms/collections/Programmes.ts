import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Programmes: CollectionConfig = {
  slug: "programmes",
  admin: {
    useAsTitle: "title",
    group: "Fitness Content",
    description:
      "Fitness programmes available for purchase. Use drafts to prepare changes before publishing.",
  },
  access: {
    read: () => true,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  versions: {
    drafts: true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description:
          "The programme name shown to customers, e.g. '12-Week Strength Builder'.",
      },
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        position: "sidebar",
        description:
          "URL identifier — lowercase, hyphens only, e.g. '12-week-strength-builder'. Auto-generated from title if left blank.",
      },
    },
    {
      name: "description",
      type: "richText",
      admin: {
        description:
          "Full programme description shown on the sales page. Explain what is included, who it is for, and what results to expect.",
      },
    },
    {
      name: "price",
      type: "number",
      required: true,
      min: 0,
      admin: {
        description:
          "Price in your currency (e.g. 49 for £49). Set to 0 for a free programme.",
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "Main image shown on programme cards and the sales page. Recommended: landscape, at least 1200×800px.",
      },
    },
    {
      name: "phases",
      type: "relationship",
      relationTo: "programme-phases",
      hasMany: true,
      admin: {
        description:
          "The phases that make up this programme, in order. Create phases first, then attach them here.",
      },
    },
  ],
};
