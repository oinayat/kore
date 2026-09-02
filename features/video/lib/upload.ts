import "server-only";

import { randomUUID } from "node:crypto";

import type { Programme } from "@/payload-types";
import { getPayload } from "payload";

import { withLock } from "@/lib/kv-lock";
import { deleteUpload } from "@/lib/mux/asset";
import { createDirectUpload } from "@/lib/mux/upload";
import config from "@payload-config";
import { findWorkoutVideo, updateWorkoutVideo } from "./repository";
import type { VideoPassthrough } from "./types";

export type StartVideoUploadInput = {
  programmeId: number;
  dayId: string;
};

export type StartVideoUploadResult = {
  url: string;
  uploadId: string;
};

/**
 * Starts a new Mux Direct Upload for a day's workout — used for both the
 * first upload and every subsequent replace. There is deliberately no
 * separate "replace" code path: that divergence is what previously let the
 * UI call the wrong endpoint and left the DB never told a new attempt had
 * begun.
 *
 * Sequence:
 *   1. Lock the programme document (see lib/kv-lock) — this and the webhook
 *      handler both do read-modify-write on the same doc.
 *   2. Read the current stored video state for the day.
 *   3. If a previous upload never completed (no assetId yet), cancel it —
 *      it's being abandoned.
 *   4. If a previous asset IS ready, do NOT delete it yet — carry it forward
 *      as `oldAssetId`. It stays playable until the new attempt is confirmed
 *      ready (features/video/lib/webhook.ts), so a failed replacement never
 *      destroys a working video.
 *   5. Create the new Direct Upload with a fresh `attemptId` baked into the
 *      passthrough, and persist {uploadId, status: "uploading", attemptId,
 *      oldAssetId} to Payload BEFORE returning — this is what the client
 *      polls against, and it must exist before the browser can possibly
 *      finish uploading and trigger a webhook.
 */
export async function startVideoUpload(
  input: StartVideoUploadInput,
  options: { siteUrl: string },
): Promise<StartVideoUploadResult> {
  const payload = await getPayload({ config });

  return withLock(payload, `programme-video:${input.programmeId}`, async () => {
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

    // Abandoning a previous attempt that never finished — safe to cancel.
    if (current.uploadId && !current.assetId) {
      await deleteUpload(current.uploadId).catch((err) => {
        console.error("[video] failed to cancel previous upload:", err);
      });
    }

    // A previously-ready (or still-pending-cleanup) asset is carried forward
    // rather than deleted here. See webhook.ts for teardown.
    const oldAssetId = current.assetId ?? current.oldAssetId ?? null;

    const attemptId = randomUUID();
    const passthrough: VideoPassthrough = {
      programmeId: input.programmeId,
      dayId: input.dayId,
      attemptId,
    };

    const upload = await createDirectUpload(passthrough, {
      siteUrl: options.siteUrl,
    });

    await updateWorkoutVideo(
      input.programmeId,
      input.dayId,
      {
        uploadId: upload.uploadId,
        assetId: null,
        playbackId: null,
        status: "uploading",
        attemptId,
        oldAssetId,
      },
      payload,
      { draft: true },
    );

    return { url: upload.url, uploadId: upload.uploadId };
  });
}
