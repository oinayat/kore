/**
 * Application-level video state machine (Point 14 of the video plan).
 *
 * The coach sees a small, stable set of states regardless of Mux's far more
 * granular internal states. This is the single source of truth for what a
 * workout video can be.
 *
 *   none
 *    ↓
 *   uploading
 *    ↓
 *   processing
 *    ↓
 *   ready
 *
 * with:
 *   uploading   → errored
 *   processing  → errored
 *
 * `ready` is terminal (final). `errored` is terminal and requires an explicit
 * re-upload to move back into `uploading`.
 */
export const VIDEO_STATUSES = [
  "none",
  "uploading",
  "processing",
  "ready",
  "errored",
] as const;

export type VideoStatus = (typeof VIDEO_STATUSES)[number];

/**
 * The video value as stored on `workout.video`. Mux-specific fields are kept
 * internally (Point 7) but the domain model exposes them cleanly so the rest
 * of the application never needs to reason about Mux directly.
 */
export interface WorkoutVideo {
  /** Mux Direct Upload id — used to correlate the in-flight upload. */
  uploadId?: string | null;
  /** Mux asset id — populated once Mux creates the asset from the upload. */
  assetId?: string | null;
  /** Mux playback id — populated when the asset is ready for playback. */
  playbackId?: string | null;
  status: VideoStatus;
}

/** Raw video value as it may arrive from Payload (nullable sub-fields). */
export type StoredWorkoutVideo = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: VideoStatus | null;
};

/**
 * Application identifiers embedded in the Mux asset `passthrough` (Point 9).
 *
 * The server attaches this metadata when creating the Direct Upload; Mux copies
 * it onto the resulting asset; the webhook reads it back and uses it to find
 * the day to update (Point 11 — webhook is the source of truth).
 */
export interface VideoPassthrough {
  programmeId: number;
  dayId: string;
}

/** Parses a passthrough string produced by {@link encodePassthrough}. */
export function encodePassthrough(passthrough: VideoPassthrough): string {
  return JSON.stringify(passthrough);
}

/** Parses a passthrough string back into application identifiers. */
export function decodePassthrough(
  passthrough: string | null | undefined,
): VideoPassthrough | null {
  if (!passthrough) {
    return null;
  }

  try {
    const parsed = JSON.parse(passthrough) as Partial<VideoPassthrough>;
    if (
      typeof parsed.programmeId === "number" &&
      typeof parsed.dayId === "string"
    ) {
      return { programmeId: parsed.programmeId, dayId: parsed.dayId };
    }
    return null;
  } catch {
    return null;
  }
}
