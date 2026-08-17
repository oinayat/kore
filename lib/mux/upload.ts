import "server-only";

import mux from "@/lib/mux/client";
import type { VideoPassthrough } from "@/features/video/lib/types";
import { encodePassthrough } from "@/features/video/lib/types";

/** Signed upload URL + upload id returned to the browser for a Direct Upload. */
export type DirectUploadResult = {
  url: string;
  uploadId: string;
};

/**
 * Creates a Mux Direct Upload (Point 10).
 *
 * The server owns upload creation (Point 9): it attaches the application's
 * identifiers (`programmeId` + `dayId`) to the resulting asset via
 * `passthrough` so the webhook can correlate the finished asset back to the
 * exact day. The video bytes never pass through Payload — the browser uploads
 * straight to the signed URL Mux returns.
 *
 * `playbackPolicy` is decided server-side (from the workout's `isPreview`) so
 * a client can never influence whether a video is gated behind a purchase.
 *
 * @param siteUrl used to set the CORS origin so a browser can POST to Mux.
 */
export async function createDirectUpload(
  passthrough: VideoPassthrough,
  options: { playbackPolicy: "public" | "signed"; siteUrl: string },
): Promise<DirectUploadResult> {
  const upload = await mux.video.uploads.create({
    cors_origin: new URL(options.siteUrl).origin,
    timeout: 3600,
    new_asset_settings: {
      passthrough: encodePassthrough(passthrough),
      playback_policies: [options.playbackPolicy],
      mp4_support: "none",
    },
  });

  if (!upload.id || !upload.url) {
    throw new Error("Mux Direct Upload did not return an upload URL.");
  }

  return { url: upload.url, uploadId: upload.id };
}
