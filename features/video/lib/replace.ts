import "server-only";

import type { Programme } from "@/payload-types";
import { getPayload } from "payload";

import { deleteAsset, deleteUpload } from "@/lib/mux/asset";
import { createDirectUpload } from "@/lib/mux/upload";
import config from "@payload-config";
import { findWorkoutVideo, updateWorkoutVideo } from "./repository";
import type { VideoPassthrough } from "./types";

export type ReplaceVideoUploadInput = {
  programmeId: number;
  dayId: string;
};

export type ReplaceVideoUploadResult = {
  url: string;
  uploadId: string;
};

/**
 * Replaces the existing workout video for a day:
 *
 * 1. Reads the current stored video state (assetId, uploadId) from Payload.
 * 2. Deletes the old Mux asset (if any) — 404 is treated as already gone.
 * 3. Cancels the old Mux upload (if any and still pending) — 400/404 are safe.
 * 4. Creates a new Mux Direct Upload (always-signed, same as initial upload).
 * 5. Resets the stored video fields to a clean uploading state with the new
 *    uploadId so the Payload document is consistent before the webhook fires.
 *
 * The existing webhook handler (features/video/lib/webhook.ts) takes over
 * from step 5 onwards — it already handles new asset IDs correctly via its
 * inline idempotency guards, so no changes are needed there.
 *
 * Mirrors createVideoUpload in features/video/lib/upload.ts.
 */
export async function replaceVideoUpload(
  input: ReplaceVideoUploadInput,
  options: { siteUrl: string },
): Promise<ReplaceVideoUploadResult> {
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

  const current = findWorkoutVideo(programme as Programme, input.dayId);

  if (!current) {
    throw new Error("Day workout not found");
  }

  // --- Tear down old Mux resources (best-effort, order matters) ------------

  // Delete the asset first — this also invalidates its playback IDs on Mux's
  // side, so any in-flight signed tokens for the old video stop working.
  // We do this before creating the new upload so there's no window where two
  // live assets exist for the same day.
  if (current.assetId) {
    await deleteAsset(current.assetId);
  }

  // Cancel the old upload only if there's no assetId yet (i.e. the upload
  // never completed). If an asset was created from it, the upload object is
  // already immutable on Mux's side — deleteUpload handles that gracefully.
  if (current.uploadId && !current.assetId) {
    await deleteUpload(current.uploadId);
  }

  // --- Create the new upload -----------------------------------------------

  const passthrough: VideoPassthrough = {
    programmeId: input.programmeId,
    dayId: input.dayId,
  };

  const upload = await createDirectUpload(passthrough, {
    siteUrl: options.siteUrl,
  });

  // --- Reset stored video state --------------------------------------------

  // Write the new uploadId immediately so the form is consistent. The webhook
  // will overwrite assetId + playbackId + status as the new upload progresses.
  await updateWorkoutVideo(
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

  return {
    url: upload.url,
    uploadId: upload.uploadId,
  };
}
