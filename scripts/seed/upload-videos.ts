/**
 * One-off bootstrap for seed workout videos.
 *
 * Run with: pnpm seed:videos
 *
 * For each entry in scripts/seed/data/videos.ts:
 *   - ids already configured and the asset still ready → skip;
 *   - a ready Mux asset matching the entry's passthrough marker → reuse it;
 *   - otherwise → upload the local MP4, wait for encode, cache the ids.
 *
 * Idempotent: safe to run any number of times; only missing videos are
 * uploaded, so repeated runs never create orphaned Mux assets. Discovered or
 * uploaded ids are written back into scripts/seed/data/videos.ts, after
 * which `pnpm seed` attaches them to every workout day by reference.
 */

import { ensureSeedVideos } from "./lib/mux-video";

if (process.env.NODE_ENV === "production") {
  throw new Error(
    "Refusing to run seed:videos with NODE_ENV=production. Demo content " +
      "provisioning belongs to development environments only.",
  );
}

async function main(): Promise<void> {
  console.log("Provisioning seed workout videos (idempotent)...\n");
  const videos = await ensureSeedVideos({ allowUpload: true });

  console.log(`\nResolved ${videos.length} seed video(s):`);
  for (const video of videos) {
    console.log(`  ${video.label}`);
    console.log(`    asset id:    ${video.assetId}`);
    console.log(`    playback id: ${video.playbackId}`);
  }
  console.log("\nRun `pnpm seed` to attach these to every workout day.");
}

main()
  .then(() => {
    console.log("\nDone.");
    process.exit(0);
  })
  .catch((err: unknown) => {
    console.error("seed:videos failed:", err);
    process.exit(1);
  });
