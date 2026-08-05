import type { CollectionConfig } from "payload";
import { isAdminOrCoachAdmin } from "../access";

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
  },
  auth: true,
  access: {
    admin: isAdminOrCoachAdmin,
  },
  fields: [
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "customer",
      options: [
        { label: "Admin", value: "admin" },
        { label: "Coach", value: "coach" },
        { label: "Customer", value: "customer" },
      ],
      access: {
        create: ({ req: { user } }) => user?.role === "admin",
        update: ({ req: { user } }) => user?.role === "admin",
      },
    },
    {
      name: "name",
      type: "text",
    },
  ],
};
