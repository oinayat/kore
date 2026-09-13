import type { CollectionConfig } from "payload";
import { isSelf } from "../access";

/**
 * Tracks a customer's completion state within a purchased programme.
 *
 * One record exists per (customer, programme) pair. `completedWorkoutIds`
 * stores the `day.id` (workout day) values a customer has marked complete,
 * in completion order. The "current" workout — where the customer should
 * resume — is not stored: it is always derived as the first incomplete
 * workout in programme sequence. This keeps the record trivially consistent
 * (there is nothing to drift out of sync when content is reordered).
 *
 * Access follows the `isSelf` pattern: a customer may read/update only the
 * records where `user` is themselves; staff may view and manage everything.
 * `create` is intentionally staff-only so customers cannot fabricate progress
 * through the admin API — writes happen exclusively through the server action.
 */
export const ProgrammeProgress: CollectionConfig = {
  slug: "programme-progress",
  admin: {
    useAsTitle: "id",
    group: "Commerce",
    description:
      "Per-customer completion state for purchased programmes. One record per customer + programme; completed workout day IDs are stored and 'current' is derived as the first incomplete workout.",
    defaultColumns: ["user", "programme", "updatedAt"],
  },
  access: {
    read: isSelf,
    create: ({ req: { user } }) =>
      user?.role === "admin" || user?.role === "coach",
    update: isSelf,
    delete: isSelf,
  },
  fields: [
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
      admin: {
        description: "The customer this progress record belongs to.",
      },
    },
    {
      name: "programme",
      type: "relationship",
      relationTo: "programmes",
      required: true,
      admin: {
        description: "The purchased programme this progress refers to.",
      },
    },
    {
      name: "completedWorkoutIds",
      type: "json",
      defaultValue: [],
      admin: {
        description:
          "Workout day IDs the customer has completed, in completion order. 'Current' is derived as the first incomplete workout in sequence.",
      },
    },
  ],
};
