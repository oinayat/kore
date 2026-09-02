export const VIDEO_STATUSES = [
  "none",
  "uploading",
  "ready",
  "errored",
] as const;

export type VideoStatus = (typeof VIDEO_STATUSES)[number];

export interface WorkoutVideo {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status: VideoStatus;
  /** Correlates Mux webhook events to the upload attempt that produced them. */
  attemptId?: string | null;
  /** Asset pending deletion once the current attempt reaches "ready". */
  oldAssetId?: string | null;
}

export type StoredWorkoutVideo = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: VideoStatus | null;
  attemptId?: string | null;
  oldAssetId?: string | null;
};

export interface VideoPassthrough {
  programmeId: number;
  dayId: string;
  /**
   * Identifies a single upload attempt. Baked into the Mux asset via
   * passthrough so every webhook event about it can be checked against the
   * attempt currently on record — this is what makes replace-while-uploading
   * and out-of-order webhook delivery safe.
   */
  attemptId: string;
}

export function encodePassthrough(passthrough: VideoPassthrough): string {
  return JSON.stringify(passthrough);
}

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
      typeof parsed.dayId === "string" &&
      typeof parsed.attemptId === "string"
    ) {
      return {
        programmeId: parsed.programmeId,
        dayId: parsed.dayId,
        attemptId: parsed.attemptId,
      };
    }

    return null;
  } catch {
    return null;
  }
}
