import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const ProgrammeDays: CollectionConfig = {
  slug: "programme-days",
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
      name: "dayNumber",
      type: "number",
      required: true,
    },
    {
      name: "workouts",
      type: "relationship",
      relationTo: "workouts",
      hasMany: true,
    },
  ],
};
