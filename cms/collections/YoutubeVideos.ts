import type { CollectionConfig } from "payload";

import {
  fetchYouTubeMeta,
  parseYouTubeId,
} from "@/features/youtube/lib/youtube";
import { isAdminOrCoach } from "../access";

/**
 * Public videos from the coach's own YouTube channel, embedded on marketing
 * pages via the `youtubeGrid` block. Unlike Mux video (purchase-gated,
 * self-hosted), these are public content the coach wants to surface — the
 * runtime app only ever renders a stored thumbnail; the iframe loads
 * (youtube-nocookie) on click.
 *
 * The admin pastes any YouTube URL format; hooks extract the video ID and
 * auto-fill title/author/thumbnail from YouTube's public oEmbed endpoint
 * (no API key). Metadata is stored at save-time so the site never calls
 * YouTube at render time.
 */
export const YoutubeVideos: CollectionConfig = {
  slug: "youtube-videos",
  admin: {
    useAsTitle: "title",
    group: "Content",
    description:
      "Public videos from the coach's own YouTube channel. Paste any YouTube URL — the video ID and metadata are extracted automatically.",
  },
  access: {
    read: () => true,
    create: isAdminOrCoach,
    update: isAdminOrCoach,
    delete: isAdminOrCoach,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data;

        const youtubeId = parseYouTubeId(data.videoUrl);
        if (!youtubeId) {
          throw new Error(
            "Could not read a YouTube video ID from that URL. Paste a full watch/shorts/youtu.be link or the 11-character video ID.",
          );
        }
        data.youtubeId = youtubeId;
        return data;
      },
    ],
    beforeChange: [
      async ({ data }) => {
        if (!data?.youtubeId) return data;

        // Metadata is best-effort: a YouTube hiccup must never block a save.
        const meta = await fetchYouTubeMeta(data.youtubeId);
        if (!meta) return data;

        return {
          ...data,
          title: data.title || meta.title,
          author: data.author || meta.author,
          thumbnailUrl: meta.thumbnailUrl,
        };
      },
    ],
  },
  fields: [
    {
      name: "videoUrl",
      type: "text",
      required: true,
      admin: {
        description:
          "Paste any YouTube link — watch?v=, youtu.be/, shorts/, or embed/. The title and thumbnail are fetched automatically after save.",
      },
    },
    {
      name: "youtubeId",
      type: "text",
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description: "Extracted video ID (set automatically).",
      },
    },
    {
      name: "title",
      type: "text",
      admin: {
        readOnly: true,
        description: "Fetched from YouTube. Edit to override the shown title.",
      },
    },
    {
      name: "author",
      type: "text",
      admin: { readOnly: true, description: "Channel name (fetched)." },
    },
    {
      name: "thumbnailUrl",
      type: "text",
      admin: {
        readOnly: true,
        description: "Thumbnail used by the site facade (fetched).",
      },
    },
  ],
};
