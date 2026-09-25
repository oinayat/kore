import "server-only";

import { getMux } from "@/lib/mux/client";

/**
 * Returns the signing key id and private key for playback JWTs. These are
 * server-only secrets (`MUX_SIGNING_KEY_ID` / `MUX_SIGNING_PRIVATE_KEY`) and must never
 * be exposed to the client (docs/video-streaming.md + .clinerules/06-security).
 */
function getPlaybackSigningCredentials() {
  const keyId = process.env.MUX_SIGNING_KEY_ID;
  const privateKey = process.env.MUX_SIGNING_PRIVATE_KEY;

  if (!keyId || !privateKey) {
    throw new Error(
      "MUX_SIGNING_KEY_ID and MUX_SIGNING_PRIVATE_KEY must be defined in environment variables",
    );
  }

  return { keyId, privateKey };
}

/**
 * Mints a short-lived signed playback token scoped to a single asset.
 *
 * The token expires after `maxAgeSeconds` and the playback is duration-limited
 * to prevent casual sharing/reuse. This is the content-protection layer; the
 * app-level entitlement check (who may ask for a token at all) happens before
 * this is ever called.
 */
export async function signPlaybackToken(
  playbackId: string,
  options: { maxAgeSeconds?: number; playbackDurationLimit?: number } = {},
): Promise<string> {
  const { keyId, privateKey } = getPlaybackSigningCredentials();

  const params: Record<string, string> = {};
  if (options.playbackDurationLimit) {
    params.playbackDurationLimit = String(options.playbackDurationLimit);
  }

  return getMux().jwt.signPlaybackId(playbackId, {
    keyId,
    keySecret: privateKey,
    expiration: `${options.maxAgeSeconds ?? 60 * 60}s`,
    type: "video",
    params,
  });
}
