import type { CollectionConfig } from "payload";
import { isAdminOrCoach } from "../access";
import { blocks } from "../blocks";

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    group: "Content",
    description:
      "Site pages built from reusable content blocks. Publish to make changes live — drafts are never rendered on the site.",
  },
  access: {
    read: ({ req }) => {
      if (req.user) {
        return true;
      }

      return {
        _status: {
          equals: "published",
        },
      };
    },
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  versions: {
    drafts: {
      autosave: {
        interval: 375,
      },
    },
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: {
        description: "Page title used in the browser tab and SEO.",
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
          "URL path for this page, e.g. 'about' makes the page available at /about. Lowercase, hyphens only.",
      },
    },
    {
      name: "layout",
      type: "blocks",
      label: "Content Blocks",
      blocks,
      admin: {
        description:
          "Build the page by adding blocks in order. Each block is a section of the page — Hero, text, images, programme grid, etc.",
      },
    },
  ],
};
