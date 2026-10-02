import type { CollectionConfig } from "payload";
import { isAdminOrCoach, publicRead } from "../access";

/**
 * Public nutrition guides — articles, meal plans, dietary advice.
 * Treated as public marketing/bonus content, not purchase-gated.
 * Deliberate simplification: avoids new access-control rules for a
 * job-spec item marked "if required."
 */
export const NutritionGuides: CollectionConfig = {
  slug: "nutrition-guides",
  admin: {
    useAsTitle: "title",
    group: "Content",
    description:
      "Nutrition articles and guides visible to all site visitors. Not purchase-gated.",
  },
  access: {
    read: publicRead,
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
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        position: "sidebar",
        description: "URL-safe identifier, e.g. high-protein-meal-prep",
      },
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      admin: {
        description: "Short description shown on guide cards (1–2 sentences).",
      },
    },
    {
      name: "content",
      type: "richText",
      admin: {
        description: "Full guide content.",
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Cover image shown on guide cards and the guide page.",
      },
    },
    {
      name: "featured",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Pin this guide to the top of the nutrition grid.",
      },
    },
  ],
};
