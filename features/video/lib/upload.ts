import "server-only";

import { getPayload } from "payload";
import type { Programme } from "@/payload-types";

import config from "@payload-config";
import { createDirectUpload } from "@/lib/mux/upload";
import { updateWorkoutVideo } from "./repository";
import type { VideoPassthrough } from "./types";

export type CreateVideoUploadInput = {
  programmeId: number;
  dayId: string;
};

export type CreateVideoUploadResult = {
  url: string;
  uploadId: string;
};

/** Reads the workout (and its `isPreview`) for a day, or null when absent. */
function findWorkout(
  programme: Programme,
  dayId: string,
): { isPreview: boolean } | null {
  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      if (day?.id === dayId && day.workout) {
        return { isPreview: day.workout.isPreview ?? false };
      }
    }
  }
  return null;
}

/**
 * Creates a Mux Direct Upload for a workout's video and records the in-flight
 * upload state on the workout (Point 9 + Point 10).
 *
 * The server:
 *  - resolves the day to confirm it exists and reads `isPreview` (so the
 *    signed/public playback policy cannot be spoofed by the client),
 *  - creates the Mux Direct Upload with the application metadata attached,
 *  - persists `{ uploadId, status: "uploading" }` on the workout,
 *  - returns the signed upload URL for the browser to upload directly to Mux.
 */
export async function createVideoUpload(
  input: CreateVideoUploadInput,
  options: { siteUrl: string },
): Promise<CreateVideoUploadResult> {
  const payload = await getPayload({ config });

  const programme = await payload.findByID({
    collection: "programmes",
    id: input.programmeId,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    throw new Error("Programme not found");
  }

  const workout = findWorkout(programme, input.dayId);
  if (!workout) {
    throw new Error("Day workout not found");
  }

  const passthrough: VideoPassthrough = {
    programmeId: input.programmeId,
    dayId: input.dayId,
  };

  const upload = await createDirectUpload(passthrough, {
    playbackPolicy: workout.isPreview ? "public" : "signed",
    siteUrl: options.siteUrl,
  });

  await updateWorkoutVideo(
    input.programmeId,
    input.dayId,
    { uploadId: upload.uploadId, status: "uploading" },
    payload,
  );

  return { url: upload.url, uploadId: upload.uploadId };
}
