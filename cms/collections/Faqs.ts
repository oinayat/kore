import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Faqs: CollectionConfig = {
  slug: "faqs",
  admin: {
    useAsTitle: "question",
    group: "Content",
    description:
      "Frequently asked questions shown in the FAQ accordion block. Drag to reorder.",
  },
  access: {
    read: () => true,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  fields: [
    {
      name: "question",
      type: "text",
      required: true,
      admin: {
        description: "The question as a customer would ask it.",
      },
    },
    {
      name: "answer",
      type: "richText",
      required: true,
      admin: {
        description: "Clear, plain-language answer. Avoid jargon.",
      },
    },
    {
      name: "order",
      type: "number",
      admin: {
        description:
          "Display order — lower numbers appear first. Use 10, 20, 30 etc. to leave room for reordering.",
      },
    },
  ],
};
