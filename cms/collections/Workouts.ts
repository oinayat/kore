import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Workouts: CollectionConfig = {
  slug: "workouts",
  admin: {
    useAsTitle: "title",
    group: "Fitness Content",
    description:
      "A workout session containing one or more exercises. Reuse workouts across multiple programme days.",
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
        description: "Workout name, e.g. 'Upper Body Strength A'.",
      },
    },
    {
      name: "description",
      type: "richText",
      admin: {
        description:
          "Optional workout overview — warm-up notes, technique cues, intensity guidance.",
      },
    },
    {
      name: "video",
      type: "upload",
      relationTo: "private-media",
      admin: {
        description:
          "Optional workout video. Only visible to customers who have purchased this programme.",
      },
    },
    {
      name: "videoUrl",
      type: "text",
      admin: {
        description:
          "External video link (YouTube or Vimeo) as an alternative to uploading a file.",
      },
    },
    {
      name: "duration",
      type: "number",
      admin: {
        description: "Estimated duration in minutes, e.g. 45.",
      },
    },
    {
      name: "exercises",
      type: "relationship",
      relationTo: "exercises",
      hasMany: true,
      admin: {
        description:
          "Exercises in this workout, in order. Create exercises first, then attach them here.",
      },
    },
  ],
};
