import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const ProgrammePhases: CollectionConfig = {
  slug: "programme-phases",
  admin: {
    useAsTitle: "title",
    group: "Fitness Content",
  },
  access: {
    read: () => true,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "description",
      type: "richText",
    },
    {
      name: "order",
      type: "number",
      required: true,
    },
    {
      name: "days",
      type: "relationship",
      relationTo: "programme-days",
      hasMany: true,
    },
  ],
};
