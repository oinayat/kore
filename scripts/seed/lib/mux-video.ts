import fs from "node:fs/promises";

import Mux from "@mux/mux-node";

/**
 * Seed-only Mux video upload helper.
 *
 * Uploads a local MP4 to Mux and waits — synchronously — until the asset is
 * fully encoded and playable, so the seed can immediately attach a ready
 * `playbackId` to workout days. Deliberately separate from lib/mux/* because
 * those modules are `import "server-only"` singletons for the Next.js app;
 * this script runs under plain tsx where that guard would throw.
 *
 * Uses Direct Uploads (signed URL) so the playback policy is always `signed`,
 * matching the app's runtime invariant that no Kore video is ever served
 * without a token.
 */

const POLL_INTERVAL_MS = 5_000;
const UPLOAD_TIMEOUT_MS = 10 * 60 * 1000; // 10 min to finish transferring
const ENCODE_TIMEOUT_MS = 20 * 60 * 1000; // 20 min to finish encoding

export type SeedVideoResult = {
  assetId: string;
  playbackId: string;
};

function muxClient(): Mux {
  if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET) {
    throw new Error(
      "MUX_TOKEN_ID and MUX_TOKEN_SECRET must be defined to seed workout videos.",
    );
  }
  return new Mux({
    tokenId: process.env.MUX_TOKEN_ID,
    tokenSecret: process.env.MUX_TOKEN_SECRET,
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitWithDeadline(
  startedAt: number,
  timeoutMs: number,
  what: string,
): void {
  if (Date.now() - startedAt > timeoutMs) {
    throw new Error(`Timed out after ${Math.round(timeoutMs / 1000)}s ${what}`);
  }
}

/**
 * Uploads one local MP4 and blocks until Mux reports the asset as ready.
 * Logs every stage so a one-off seed run is fully auditable.
 */
export async function uploadSeedVideo(
  sourcePath: string,
  label: string,
): Promise<SeedVideoResult> {
  const mux = muxClient();
  const buffer = await fs.readFile(sourcePath);

  console.log(`SEED: [video] ${label} — creating Mux Direct Upload...`);
  const upload = await mux.video.uploads.create({
    cors_origin: "http://localhost:3000",
    timeout: 3600,
    new_asset_settings: {
      playback_policies: ["signed"],
      mp4_support: "none",
    },
  });
  if (!upload.id || !upload.url) {
    throw new Error(`[video] ${label}: Mux did not return an upload URL.`);
  }
  console.log(`SEED: [video] ${label} — upload id ${upload.id}`);

  // Point PUT: raw file bytes straight to the signed URL.
  console.log(
    `SEED: [video] ${label} — uploading ${(buffer.length / 1_000_000).toFixed(1)} MB...`,
  );
  const putStartedAt = Date.now();
  const response = await fetch(upload.url, {
    method: "PUT",
    headers: { "Content-Type": "application/octet-stream" },
    body: buffer,
  });
  if (!response.ok) {
    throw new Error(
      `[video] ${label}: upload failed (${response.status} ${response.statusText}).`,
    );
  }
  console.log(
    `SEED: [video] ${label} — bytes uploaded in ${((Date.now() - putStartedAt) / 1000).toFixed(1)}s`,
  );

  // Poll the upload until Mux hands us the created asset id.
  const uploadStartedAt = Date.now();
  let assetId: string | undefined;
  while (!assetId) {
    await sleep(POLL_INTERVAL_MS);
    waitWithDeadline(uploadStartedAt, UPLOAD_TIMEOUT_MS, "awaiting asset id");
    const current = await mux.video.uploads.retrieve(upload.id);
    assetId = current.asset_id ?? undefined;
  }
  console.log(`SEED: [video] ${label} — asset ${assetId} created`);

  // Poll the asset until encoding completes and a playback id exists.
  const encodeStartedAt = Date.now();
  for (;;) {
    await sleep(POLL_INTERVAL_MS);
    waitWithDeadline(encodeStartedAt, ENCODE_TIMEOUT_MS, "awaiting encode");
    const asset = await mux.video.assets.retrieve(assetId);
    if (asset.status === "ready") {
      const playbackId = asset.playback_ids?.[0]?.id;
      if (!playbackId) {
        throw new Error(
          `[video] ${label}: asset is ready but has no playback id.`,
        );
      }
      console.log(
        `SEED: [video] ${label} — ready (playback ${playbackId}, ${((Date.now() - encodeStartedAt) / 1000).toFixed(0)}s encode)`,
      );
      return { assetId, playbackId };
    }
    if (asset.status === "errored") {
      throw new Error(`[video] ${label}: Mux asset errored during encoding.`);
    }
  }
}
