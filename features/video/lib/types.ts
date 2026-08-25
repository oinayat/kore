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
}

export type StoredWorkoutVideo = {
  uploadId?: string | null;
  assetId?: string | null;
  playbackId?: string | null;
  status?: VideoStatus | null;
};

export interface VideoPassthrough {
  programmeId: number;
  dayId: string;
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
      typeof parsed.dayId === "string"
    ) {
      return {
        programmeId: parsed.programmeId,
        dayId: parsed.dayId,
      };
    }

    return null;
  } catch {
    return null;
  }
}
