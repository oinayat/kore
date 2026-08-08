import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const ProgrammeDays: CollectionConfig = {
  slug: "programme-days",
  admin: {
    useAsTitle: "title",
    group: "Fitness Content",
    description:
      "A single training day within a phase. Attach workouts to each day.",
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
      admin: {
        description: "Day label, e.g. 'Day 1: Upper Body' or 'Rest Day'.",
      },
    },
    {
      name: "dayNumber",
      type: "number",
      required: true,
    },
    {
      name: "description",
      type: "richText",
      admin: {
        description: "Optional notes or instructions for this day.",
      },
    },
    {
      name: "workouts",
      type: "relationship",
      relationTo: "workouts",
      hasMany: true,
      admin: {
        description: "Workouts assigned to this day, in order.",
      },
    },
  ],
};
