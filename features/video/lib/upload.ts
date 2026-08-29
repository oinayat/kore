import "server-only";

import type { Programme } from "@/payload-types";
import { getPayload } from "payload";

import { createDirectUpload } from "@/lib/mux/upload";
import config from "@payload-config";
import type { VideoPassthrough } from "./types";

export type CreateVideoUploadInput = {
  programmeId: number;
  dayId: string;
};

export type CreateVideoUploadResult = {
  url: string;
  uploadId: string;
};

/**
 * Checks that the day exists and carries a workout.
 *
 * `isPreview` is intentionally NOT read here: assets are always created
 * `signed`, so the preview flag no longer influences the upload in any way.
 * It is applied later, at playback time, by `resolvePlayback`.
 */
function hasWorkout(programme: Programme, dayId: string): boolean {
  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      if (day?.id === dayId && day.workout) {
        return true;
      }
    }
  }

  return false;
}

export async function createVideoUpload(
  input: CreateVideoUploadInput,
  options: { siteUrl: string },
): Promise<CreateVideoUploadResult> {
  const payload = await getPayload({ config });

  const programme = await payload.findByID({
    collection: "programmes",
    id: input.programmeId,
    draft: true,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    throw new Error("Programme not found");
  }

  if (!hasWorkout(programme, input.dayId)) {
    throw new Error("Day workout not found");
  }

  const passthrough: VideoPassthrough = {
    programmeId: input.programmeId,
    dayId: input.dayId,
  };

  const upload = await createDirectUpload(passthrough, {
    siteUrl: options.siteUrl,
  });

  return {
    url: upload.url,
    uploadId: upload.uploadId,
  };
}
