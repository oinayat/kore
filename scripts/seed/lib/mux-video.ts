import fs from "node:fs/promises";
import path from "node:path";

import Mux from "@mux/mux-node";

import { seedVideosData, type SeedVideoSeed } from "../data/videos";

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

function isMuxNotFound(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const e = err as Record<string, unknown>;
  if (typeof e.status === "number") return e.status === 404;
  if (typeof e.statusCode === "number") return e.statusCode === 404;
  return false;
}

export type AssetState = "ready" | "encoding" | "missing";

/** Checks a Mux asset's current state; "missing" means deleted from Mux. */
export async function getAssetState(assetId: string): Promise<AssetState> {
  try {
    const asset = await muxClient().video.assets.retrieve(assetId);
    return asset.status === "ready" ? "ready" : "encoding";
  } catch (err: unknown) {
    if (isMuxNotFound(err)) return "missing";
    throw err;
  }
}

/** Blocks until the given Mux asset reports ready (or the deadline passes). */
export async function waitUntilReady(assetId: string): Promise<void> {
  const startedAt = Date.now();
  for (;;) {
    await sleep(POLL_INTERVAL_MS);
    waitWithDeadline(startedAt, ENCODE_TIMEOUT_MS, "awaiting encode");
    const state = await getAssetState(assetId);
    if (state === "ready") return;
    if (state === "missing") {
      throw new Error(
        `[video] asset ${assetId} disappeared from Mux while waiting for it to encode.`,
      );
    }
  }
}

/**
 * Finds an existing ready Mux asset by its passthrough marker. This is what
 * makes provisioning idempotent: once an asset carries `kore-seed-video-N`,
 * it is reused on every later run instead of re-uploaded.
 */
export async function findReadyAssetByMarker(
  marker: string,
): Promise<SeedVideoResult | null> {
  for await (const asset of muxClient().video.assets.list({ limit: 100 })) {
    if (asset.passthrough !== marker || asset.status !== "ready") continue;
    const playbackId = asset.playback_ids?.[0]?.id;
    if (!playbackId) continue;
    return { assetId: asset.id, playbackId };
  }
  return null;
}

/**
 * Uploads one local MP4 and blocks until Mux reports the asset as ready.
 * The asset is stamped with `marker` as its passthrough so later runs can
 * find and reuse it instead of uploading again. Logs every stage so a
 * one-off provisioning run is fully auditable.
 */
export async function uploadSeedVideo(
  sourcePath: string,
  label: string,
  marker: string,
): Promise<SeedVideoResult> {
  const mux = muxClient();
  const buffer = await fs.readFile(sourcePath);

  console.log(`SEED: [video] ${label} — creating Mux Direct Upload...`);
  const upload = await mux.video.uploads.create({
    cors_origin: "http://localhost:3000",
    timeout: 3600,
    new_asset_settings: {
      passthrough: marker,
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

// ---------------------------------------------------------------------------
// videos.ts cache (script-generated)
// ---------------------------------------------------------------------------

const VIDEOS_FILE_PATH = path.resolve("scripts/seed/data/videos.ts");

function renderSeedVideosFile(data: SeedVideoSeed[]): string {
  const entries = data
    .map(
      (video) =>
        `  {\n    file: ${JSON.stringify(video.file)},\n    label: ${JSON.stringify(video.label)},\n    marker: ${JSON.stringify(video.marker)},\n    assetId: ${JSON.stringify(video.assetId)},\n    playbackId: ${JSON.stringify(video.playbackId)},\n  },`,
    )
    .join("\n");

  return `/**
 * Seed workout-video configuration.
 *
 * The seed attaches videos to workout days BY REFERENCE — \`pnpm seed\` never
 * uploads to Mux, so repeated runs cannot create orphaned Mux assets.
 *
 * Two ways to provision the ids below (they must resolve to ready, signed
 * Mux assets):
 *
 * 1. Automatic — run \`pnpm seed:videos\` once. It uploads the local MP4s,
 *    stores a stable passthrough marker on each asset, caches the ids here,
 *    and is idempotent on every later run (reuses assets by marker).
 * 2. Manual — upload any two videos in the Mux dashboard and paste each
 *    asset id + playback id into the matching entry below.
 *
 * If the ids set here stop resolving (asset deleted in Mux), re-run
 * \`pnpm seed:videos\` to re-provision.
 */
export type SeedVideoSeed = {
  /** MP4 filename inside scripts/seed/assets/. */
  file: string;
  /** Human label used in seed logs. */
  label: string;
  /** Stable marker stored on the Mux asset as passthrough; enables idempotent reuse. */
  marker: string;
  /** Mux asset id (filled by \`pnpm seed:videos\`, or paste manually). */
  assetId: string | null;
  /** Signed playback id (filled by \`pnpm seed:videos\`, or paste manually). */
  playbackId: string | null;
};

export const seedVideosData: SeedVideoSeed[] = [
${entries}
];
`;
}

async function writeSeedVideosFile(data: SeedVideoSeed[]): Promise<void> {
  await fs.writeFile(VIDEOS_FILE_PATH, renderSeedVideosFile(data), "utf8");
  console.log("[video] cached current ids in scripts/seed/data/videos.ts");
}

// ---------------------------------------------------------------------------
// Resolution
// ---------------------------------------------------------------------------

/**
 * Resolves the seed videos to ready Mux assets, in order of preference:
 * 1. ids already configured in videos.ts (verified against Mux when creds
 *    exist; a deleted asset is cleared and re-provisioned);
 * 2. an existing ready Mux asset matching the entry's passthrough marker;
 * 3. a fresh upload — only when `allowUpload` is true (pnpm seed:videos).
 *
 * Never uploads during `pnpm seed` (allowUpload: false), so repeated seeds
 * cannot create orphaned Mux assets. Any ids discovered or corrected here
 * are cached back into videos.ts.
 */
export async function ensureSeedVideos(options: {
  allowUpload: boolean;
}): Promise<SeedVideoSeed[]> {
  const hasCreds = Boolean(
    process.env.MUX_TOKEN_ID && process.env.MUX_TOKEN_SECRET,
  );
  const data = seedVideosData.map((video) => ({ ...video }));
  let changed = false;

  if (!hasCreds) {
    const configured = data.filter(
      (video) => video.assetId && video.playbackId,
    );
    console.warn(
      "[video] MUX_TOKEN_ID / MUX_TOKEN_SECRET are not set — cannot verify or provision Mux assets.",
    );
    if (configured.length < data.length) {
      console.warn(
        `[video] ${data.length - configured.length} seed video(s) unprovisioned — workout days will be created with status "none".`,
      );
    }
    return configured;
  }

  const missing: string[] = [];

  for (const video of data) {
    if (video.assetId && video.playbackId) {
      const state = await getAssetState(video.assetId);
      if (state === "ready") {
        console.log(
          `[video] ${video.label} — using configured asset ${video.assetId}`,
        );
        continue;
      }
      if (state === "encoding") {
        console.log(
          `[video] ${video.label} — configured asset still encoding, waiting...`,
        );
        await waitUntilReady(video.assetId);
        continue;
      }
      console.log(
        `[video] ${video.label} — configured asset ${video.assetId} no longer exists in Mux`,
      );
      video.assetId = null;
      video.playbackId = null;
      changed = true;
    }

    const existing = await findReadyAssetByMarker(video.marker);
    if (existing) {
      video.assetId = existing.assetId;
      video.playbackId = existing.playbackId;
      changed = true;
      console.log(
        `[video] ${video.label} — reusing existing Mux asset ${existing.assetId} (playback ${existing.playbackId})`,
      );
      continue;
    }

    if (!options.allowUpload) {
      missing.push(`${video.label} (marker: ${video.marker})`);
      continue;
    }

    const uploaded = await uploadSeedVideo(
      path.resolve("scripts/seed/assets", video.file),
      video.label,
      video.marker,
    );
    video.assetId = uploaded.assetId;
    video.playbackId = uploaded.playbackId;
    changed = true;
  }

  if (changed) {
    await writeSeedVideosFile(data);
  }

  if (missing.length > 0) {
    throw new Error(
      `Unprovisioned seed videos: ${missing.join("; ")}. Run \`pnpm seed:videos\` once to upload the local MP4s and cache the ids, or paste asset/playback ids from the Mux dashboard into scripts/seed/data/videos.ts.`,
    );
  }

  return data.filter((video) => video.assetId && video.playbackId);
}
