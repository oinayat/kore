import type { Block } from "payload";

/**
 * A grid of public YouTube videos from the coach's own channel, pulled from
 * the `youtube-videos` collection (admin pastes URLs there; metadata is
 * auto-fetched). Rendered with a click-to-load facade so the page never
 * loads YouTube JS until a visitor presses play.
 */
export const YoutubeGrid: Block = {
  slug: "youtubeGrid",
  interfaceName: "YoutubeGridBlock",
  fields: [
    {
      name: "eyebrow",
      type: "text",
      admin: {
        description: "Small label shown above the heading.",
      },
    },
    {
      name: "heading",
      type: "text",
    },
    {
      name: "accentWord",
      type: "text",
      admin: {
        description: "Optional word to highlight in the heading.",
      },
    },
    {
      name: "videos",
      type: "relationship",
      relationTo: "youtube-videos",
      hasMany: true,
      required: true,
      admin: {
        description: "Public YouTube videos from the coach's channel.",
      },
    },
  ],
};
