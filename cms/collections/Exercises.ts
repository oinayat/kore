import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Exercises: CollectionConfig = {
  slug: "exercises",
  admin: {
    useAsTitle: "name",
    group: "Fitness Content",
    description:
      "Individual exercises used inside workouts. Create once, reuse across many workouts.",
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
      admin: {
        description: "Exercise name, e.g. 'Barbell Back Squat'.",
      },
    },
    {
      name: "description",
      type: "richText",
      admin: {
        description:
          "Technique notes, coaching cues, or form reminders for this exercise.",
      },
    },
    {
      name: "sets",
      type: "number",
      admin: {
        description: "Number of sets, e.g. 4.",
      },
    },
    {
      name: "reps",
      type: "number",
      admin: {
        description: "Number of reps per set, e.g. 8.",
      },
    },
    {
      name: "restTime",
      type: "number",
      admin: {
        description: "Rest between sets in seconds, e.g. 90.",
      },
    },
    {
      name: "video",
      type: "upload",
      relationTo: "private-media",
      admin: {
        description:
          "Optional exercise demonstration video. Only visible to customers who have purchased the programme.",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "Optional still image showing exercise starting position or form.",
      },
    },
  ],
};
