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

  return {
    url: upload.url,
    uploadId: upload.uploadId,
  };
}
