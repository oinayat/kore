import type { CollectionConfig } from "payload";
import { isAdminOrCoach, publicRead } from "../access";

export const Programmes: CollectionConfig = {
  slug: "programmes",
  admin: {
    useAsTitle: "title",
    group: "Fitness Content",
    description:
      "Fitness programmes available for purchase. Build phases, days, and workouts directly inside each programme.",
  },
  access: {
    read: publicRead,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  versions: {
    drafts: true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description:
          "The programme name shown to customers, e.g. '12-Week Strength Builder'.",
      },
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        position: "sidebar",
        description:
          "URL identifier — lowercase, hyphens only, e.g. '12-week-strength-builder'.",
      },
    },
    {
      name: "description",
      type: "richText",
      admin: {
        description:
          "Full programme description shown on the sales page. Explain what is included, who it is for, and what results to expect.",
      },
    },
    {
      name: "price",
      type: "number",
      required: true,
      min: 0,
      admin: {
        description:
          "Price in minor units (US cents) — e.g. 14900 for $149.00. This exact value is sent to Stripe; set to 0 for a free programme.",
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "Main image shown on programme cards and the sales page. Recommended: landscape, at least 1200×800px.",
      },
    },
    {
      name: "phases",
      type: "array",
      label: "Phases",
      admin: {
        description:
          "Programme phases (e.g. 'Phase 1: Foundation', 'Phase 2: Hypertrophy'). Add phases in order.",
      },
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          admin: {
            description: "Phase name, e.g. 'Phase 1: Foundation (Weeks 1–4)'.",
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
          name: "days",
          type: "array",
          label: "Days",
          admin: {
            description: "Training days in this phase, in order.",
          },
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              admin: {
                description:
                  "Day label, e.g. 'Day 1: Upper Body Push' or 'Rest Day'.",
              },
            },
            {
              name: "dayNumber",
              type: "number",
              required: true,
              admin: {
                description: "Day number within this phase.",
              },
            },
            {
              name: "description",
              type: "richText",
              admin: {
                description: "Optional notes or instructions for this day.",
              },
            },
            {
              name: "workout",
              type: "group",
              label: "Workout",
              admin: {
                description:
                  "The training session for this day. Leave blank for rest days.",
              },
              fields: [
                {
                  name: "title",
                  type: "text",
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
                  name: "isPreview",
                  type: "checkbox",
                  defaultValue: false,
                  admin: {
                    description:
                      "Make this workout video publicly accessible as a free preview. Purchase not required.",
                  },
                },
                {
                  name: "video",
                  type: "group",
                  label: "Video",
                  admin: {
                    description:
                      "Coach-facing video management. Upload and manage the workout video here.",
                    components: {
                      Field: "/cms/admin/components/video-field",
                    },
                  },
                  fields: [
                    {
                      name: "attemptId",
                      type: "text",
                      admin: { hidden: true },
                    },
                    {
                      name: "oldAssetId",
                      type: "text",
                      admin: { hidden: true },
                    },
                    {
                      name: "uploadId",
                      type: "text",
                      admin: {
                        hidden: true,
                      },
                    },
                    {
                      name: "assetId",
                      type: "text",
                      admin: {
                        hidden: true,
                      },
                    },
                    {
                      name: "playbackId",
                      type: "text",
                      admin: {
                        hidden: true,
                      },
                    },
                    {
                      name: "status",
                      type: "select",
                      defaultValue: "none",
                      admin: {
                        hidden: true,
                      },
                      options: [
                        { label: "No video", value: "none" },
                        { label: "Uploading", value: "uploading" },
                        { label: "Ready", value: "ready" },
                        { label: "Errored", value: "errored" },
                      ],
                    },
                  ],
                },
                {
                  name: "exercises",
                  type: "array",
                  label: "Exercises",
                  admin: {
                    description:
                      "Exercises in this workout, in order. Pick from the library and set sets/reps here.",
                  },
                  fields: [
                    {
                      name: "exercise",
                      type: "relationship",
                      relationTo: "exercises",
                      required: true,
                      admin: {
                        description:
                          "Pick an exercise from the library (create it first in the Exercises collection if needed).",
                      },
                    },
                    {
                      name: "sets",
                      type: "number",
                      admin: { description: "Number of sets, e.g. 4." },
                    },
                    {
                      name: "reps",
                      type: "number",
                      admin: { description: "Number of reps per set, e.g. 8." },
                    },
                    {
                      name: "restTime",
                      type: "number",
                      admin: {
                        description: "Rest between sets in seconds, e.g. 90.",
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
