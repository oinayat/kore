import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Exercises: CollectionConfig = {
  slug: "exercises",
  admin: {
    useAsTitle: "name",
    group: "Fitness Content",
    description:
      "Exercise library — movements used across workouts. Define the exercise once (name, image, technique notes), then prescribe sets/reps per workout.",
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
          "Technique notes, coaching cues, or form reminders. No sets/reps here — those are set per workout.",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "Optional image showing exercise starting position or form.",
      },
    },
  ],
};
