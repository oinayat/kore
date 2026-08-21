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
  document: Programme;
};

/**
 * Reads the workout for a day and returns its preview setting.
 */
function findWorkout(
  programme: Programme,
  dayId: string,
): { isPreview: boolean } | null {
  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      if (day?.id === dayId && day.workout) {
        return {
          isPreview: day.workout.isPreview ?? false,
        };
      }
    }
  }

  return null;
}

/**
 * Creates the Mux Direct Upload and persists the initial video state
 * on the current Payload draft.
 */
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

  const document = await updateWorkoutVideo(
    input.programmeId,
    input.dayId,
    {
      uploadId: upload.uploadId,
      assetId: null,
      playbackId: null,
      status: "uploading",
    },
    payload,
  );

  if (!document) {
    throw new Error("Failed to save workout video state");
  }

  return {
    url: upload.url,
    uploadId: upload.uploadId,
    document,
  };
}
