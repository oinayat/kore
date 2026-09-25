import "server-only";

import type { VideoPassthrough } from "@/features/video/lib/types";
import { encodePassthrough } from "@/features/video/lib/types";
import { getMux } from "@/lib/mux/client";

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
 * The playback policy is ALWAYS `signed`. Mux never serves a Kore video
 * without a valid token, so a `playbackId` leaked through the public
 * programme API (read access is `() => true`) is useless on its own.
 *
 * Who may actually watch — free preview, content owner, or purchaser — is
 * decided at request time by `resolvePlayback` (features/video/lib/playback.ts)
 * and minted via /api/mux/playback. `isPreview` is therefore pure application
 * state: toggling it in Payload takes effect immediately, with no Mux asset
 * that needs re-syncing.
 *
 * @param siteUrl used to set the CORS origin so a browser can POST to Mux.
 */
export async function createDirectUpload(
  passthrough: VideoPassthrough,
  options: { siteUrl: string },
): Promise<DirectUploadResult> {
  const upload = await getMux().video.uploads.create({
    cors_origin: new URL(options.siteUrl).origin,
    timeout: 3600,
    new_asset_settings: {
      passthrough: encodePassthrough(passthrough),
      playback_policies: ["signed"],
      mp4_support: "none",
    },
  });

  if (!upload.id || !upload.url) {
    throw new Error("Mux Direct Upload did not return an upload URL.");
  }

  return { url: upload.url, uploadId: upload.id };
}
