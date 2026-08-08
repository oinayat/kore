import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const ProgrammePhases: CollectionConfig = {
  slug: "programme-phases",
  admin: {
    useAsTitle: "title",
    group: "Fitness Content",
    description:
      "A phase is a block of time within a programme, e.g. 'Week 1–4: Foundation'. Add days to each phase.",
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
        description: "Phase name, e.g. 'Phase 1: Foundation' or 'Week 1–4'.",
      },
    },
    {
      name: "description",
      type: "richText",
      admin: {
        description: "Optional overview of what this phase focuses on.",
      },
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
      admin: {
        description:
          "Training days in this phase, in order. Create days first, then attach them here.",
      },
    },
  ],
};
