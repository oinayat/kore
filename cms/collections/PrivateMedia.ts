import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";

// Purchase-gated video storage.
// Payload-level read is restricted to admin/coach only.
// Customer access is intentionally NOT handled here — it will go through a
// dedicated API route that verifies a Purchases record and returns a
// short-lived signed URL. Deferred until video playback feature is built.
export const PrivateMedia: CollectionConfig = {
  slug: "private-media",
  admin: {
    group: "System",
  },
  access: {
    read: isAdminOrCoach,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
    },
  ],
  upload: {
    mimeTypes: ["video/*"],
  },
};
