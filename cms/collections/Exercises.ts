import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Exercises: CollectionConfig = {
  slug: "exercises",
  admin: {
    useAsTitle: "name",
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
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "description",
      type: "richText",
    },
    {
      name: "sets",
      type: "number",
    },
    {
      name: "reps",
      type: "number",
    },
    {
      name: "restTime",
      type: "number",
      admin: {
        description: "Rest time in seconds",
      },
    },
    {
      name: "video",
      type: "upload",
      relationTo: "private-media", // moved to private bucket — purchase-gated
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
    },
  ],
};
