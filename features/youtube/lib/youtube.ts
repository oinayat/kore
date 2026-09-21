/**
 * YouTube video helpers: URL parsing and oEmbed metadata fetch.
 *
 * Parsing is pure (unit-tested); the oEmbed fetch runs server-side only —
 * it is called from the collection hooks at CMS-save time and stores the
 * public oEmbed endpoint needs no API key and has no quota — we call it at
 * CMS-save time and store the metadata so the public site never talks to
 * YouTube at render time (matches the self-hosted Mux philosophy: only the
 * click-to-load iframe ever touches YouTube, and only after user consent).
 */

const ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Matches every URL format coaches paste:
 *  - youtube.com/watch?v=ID (with or without extra params)
 *  - youtu.be/ID
 *  - youtube.com/shorts/ID
 *  - youtube.com/embed/ID
 *  - youtube.com/live/ID
 *  - youtube.com/v/ID and /e/ (legacy)
 * A bare 11-char video ID is also accepted.
 */
const URL_PATTERN =
  /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/|v\/|e\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

export type YouTubeVideoMeta = {
  title: string;
  author: string;
  thumbnailUrl: string;
};

/** Extracts an 11-char YouTube video ID from any pasted URL format (or a bare ID). */
export function parseYouTubeId(
  input: string | null | undefined,
): string | null {
  if (!input) return null;
  const value = input.trim();
  if (ID_PATTERN.test(value)) return value;

  const match = URL_PATTERN.exec(value);
  return match?.[1] ?? null;
}

/** The canonical watch URL used for oEmbed lookups. */
export function watchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

/** Privacy-enhanced embed URL (youtube-nocookie) for the click-to-load facade. */
export function embedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`;
}

/** Highest-quality static thumbnail for the facade (no JS needed). */
export function thumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;
}

/**
 * Fetches title/author/thumbnail from YouTube's public oEmbed endpoint.
 * Returns null on any failure (network, 404, non-JSON) — callers degrade
 * gracefully and never block a save on metadata.
 */
export async function fetchYouTubeMeta(
  youtubeId: string,
): Promise<YouTubeVideoMeta | null> {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl(youtubeId))}&format=json`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return null;

    const data = (await response.json()) as {
      title?: unknown;
      author_name?: unknown;
      thumbnail_url?: unknown;
    };

    if (
      typeof data.title !== "string" ||
      typeof data.author_name !== "string" ||
      typeof data.thumbnail_url !== "string"
    ) {
      return null;
    }

    return {
      title: data.title,
      author: data.author_name,
      thumbnailUrl: data.thumbnail_url,
    };
  } catch {
    return null;
  }
}
