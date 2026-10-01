import type { CollectionConfig } from "payload";

import { generatePreviewPath } from "@/features/pages/lib/preview";
import { isAdminOrCoach } from "../access";
import { blocks } from "../blocks";

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    group: "Content",
    description:
      "Site pages built from reusable content blocks. Publish to make changes live — drafts are never rendered on the site.",
    // Both the "Preview" link and the "Live Preview" iframe funnel through the
    // draft-mode entry route (/api/preview), which verifies the preview secret,
    // authorises the editor, and enables draft mode before redirecting to the
    // real page. Drafts are only ever read there — public pages stay
    // published-only.
    preview: (doc) => generatePreviewPath({ slug: doc?.slug }),
    livePreview: {
      url: ({ data }) => generatePreviewPath({ slug: data?.slug }),
    },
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
      // Server-side Live Preview only refreshes on save, so autosave is what
      // makes the iframe feel responsive. 375ms is Payload's documented example
      // interval for this — lower it for snappier previews at the cost of more
      // draft writes.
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
