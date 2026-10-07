/**
 * Seed workout-video configuration.
 *
 * The seed attaches videos to workout days BY REFERENCE — `pnpm seed` never
 * uploads to Mux, so repeated runs cannot create orphaned Mux assets.
 *
 * Two ways to provision the ids below (they must resolve to ready, signed
 * Mux assets):
 *
 * 1. Automatic — run `pnpm seed:videos` once. It uploads the local MP4s,
 *    stores a stable passthrough marker on each asset, caches the ids here,
 *    and is idempotent on every later run (reuses assets by marker).
 * 2. Manual — upload any two videos in the Mux dashboard and paste each
 *    asset id + playback id into the matching entry below.
 *
 * If the ids set here stop resolving (asset deleted in Mux), re-run
 * `pnpm seed:videos` to re-provision.
 */
export type SeedVideoSeed = {
  /** MP4 filename inside scripts/seed/assets/. */
  file: string;
  /** Human label used in seed logs. */
  label: string;
  /** Stable marker stored on the Mux asset as passthrough; enables idempotent reuse. */
  marker: string;
  /** Mux asset id (filled by `pnpm seed:videos`, or paste manually). */
  assetId: string | null;
  /** Signed playback id (filled by `pnpm seed:videos`, or paste manually). */
  playbackId: string | null;
};

export const seedVideosData: SeedVideoSeed[] = [
  {
    file: "367684_small.mp4",
    label: "seed video 1",
    marker: "kore-seed-video-1",
    assetId: "N5yY4Q01oKilVVMlCyhp5q4s3jD949P5aWqrSHcNdhmY",
    playbackId: "ACg42ziu9c9U00vLt8WyWOGUugytdd6fUfdZLDA5eiQs",
  },
  {
    file: "no-copyright-hd_1920_1080_60fps.mp4",
    label: "seed video 2",
    marker: "kore-seed-video-2",
    assetId: "EcP3ojWgPYIogtzt02q00z6AE4H7RIryaHrGZV43G2B1k",
    playbackId: "Mk02TIhYcr01018xzy3iZwvDaEEQ02tkjto02AyVkARbNAso",
  },
];
