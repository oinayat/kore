import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

export const Purchases: CollectionConfig = {
  slug: "purchases",
  admin: {
    useAsTitle: "id",
    group: "Commerce",
  },
  access: {
    read: isAdminOrCoach,
    create: () => false,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  fields: [
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      required: true,
    },
    {
      name: "programme",
      type: "relationship",
      relationTo: "programmes",
      required: true,
    },
    {
      name: "stripePaymentId",
      type: "text",
    },
    {
      name: "amount",
      type: "number",
      required: true,
      admin: {
        description:
          "Amount paid in minor units (US cents), recorded verbatim from Stripe's checkout session total.",
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "pending",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Completed", value: "completed" },
        { label: "Refunded", value: "refunded" },
        { label: "Failed", value: "failed" },
      ],
    },
  ],
};
