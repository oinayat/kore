import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Workouts: CollectionConfig = {
  slug: "workouts",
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
      name: "video",
      type: "upload",
      relationTo: "private-media", // moved to private bucket — purchase-gated
    },
    {
      name: "videoUrl",
      type: "text",
      admin: {
        description: "External video URL (YouTube/Vimeo) as alternative",
      },
    },
    {
      name: "duration",
      type: "number",
      admin: {
        description: "Duration in minutes",
      },
    },
    {
      name: "exercises",
      type: "relationship",
      relationTo: "exercises",
      hasMany: true,
    },
  ],
};
