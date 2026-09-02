import "server-only";

import type { Programme } from "@/payload-types";
import type { Payload } from "payload";

import { withLock } from "@/lib/kv-lock";
import { deleteAsset } from "@/lib/mux/asset";
import type { MuxWebhookEvent } from "@/lib/mux/webhook";
import { findWorkoutVideo, updateWorkoutVideo } from "./repository";
import { decodePassthrough, type VideoPassthrough } from "./types";

const UPLOAD_ASSET_CREATED = "video.upload.asset_created";
const ASSET_READY = "video.asset.ready";
const ASSET_ERRORED = "video.asset.errored";

function getAssetId(data: MuxWebhookEvent["data"]): string | null {
  return typeof data.id === "string" ? data.id : null;
}

function getUploadAssetId(data: MuxWebhookEvent["data"]): string | null {
  return typeof data.asset_id === "string" ? data.asset_id : null;
}

function getPlaybackId(data: MuxWebhookEvent["data"]): string | null {
  if (!Array.isArray(data.playback_ids)) {
    return null;
  }

  const playback = data.playback_ids.find(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      typeof (item as { id?: unknown }).id === "string",
  );

  if (!playback || !("id" in playback)) {
    return null;
  }

  return typeof (playback as { id?: unknown }).id === "string"
    ? (playback as { id: string }).id
    : null;
}

function getPassthrough(event: MuxWebhookEvent): VideoPassthrough | null {
  const raw =
    typeof event.data.passthrough === "string"
      ? event.data.passthrough
      : typeof (
            event.data.new_asset_settings as
              { passthrough?: unknown } | undefined
          )?.passthrough === "string"
        ? (event.data.new_asset_settings as { passthrough: string }).passthrough
        : null;

  return decodePassthrough(raw);
}

export async function handleWebhookEvent(
  event: MuxWebhookEvent,
  payload: Payload,
): Promise<void> {
  if (
    event.type !== UPLOAD_ASSET_CREATED &&
    event.type !== ASSET_READY &&
    event.type !== ASSET_ERRORED
  ) {
    return;
  }

  const passthrough = getPassthrough(event);

  if (!passthrough) {
    return;
  }

  await withLock(
    payload,
    `programme-video:${passthrough.programmeId}`,
    async () => {
      const programme = await payload.findByID({
        collection: "programmes",
        id: passthrough.programmeId,
        draft: true,
        overrideAccess: true,
        depth: 0,
      });

      if (!programme) return;

      const current = findWorkoutVideo(
        programme as Programme,
        passthrough.dayId,
      );

      if (!current) return;

      // The core correctness guard: this event belongs to whatever attempt
      // produced it, which may not be the attempt currently on record for
      // this day (superseded by a later replace, duplicate delivery,
      // out-of-order delivery — Mux does not guarantee ordering). If it
      // doesn't match, this event is stale and must not touch state.
      if (current.attemptId !== passthrough.attemptId) {
        return;
      }

      if (event.type === UPLOAD_ASSET_CREATED) {
        const assetId = getUploadAssetId(event.data);
        if (!assetId) return;

        if (current.status === "uploading" && current.assetId === assetId) {
          return;
        }

        await updateWorkoutVideo(
          passthrough.programmeId,
          passthrough.dayId,
          { ...current, assetId, playbackId: null, status: "uploading" },
          payload,
          { draft: true },
        );
        return;
      }

      if (event.type === ASSET_READY) {
        const assetId = getAssetId(event.data);
        const playbackId = getPlaybackId(event.data);
        if (!assetId || !playbackId) return;

        // Idempotent: already settled with exactly this asset+playback pair.
        if (
          current.status === "ready" &&
          current.assetId === assetId &&
          current.playbackId === playbackId &&
          !current.oldAssetId // still has a pending cleanup — don't skip
        ) {
          return;
        }

        // The new asset is confirmed good. Attempt to delete the superseded asset
        // now — this is the only safe moment because we know the new video is
        // playable and the new playbackId is about to be written to the main
        // collection.
        //
        // If deletion fails (Mux outage, transient error) we keep oldAssetId
        // non-null in the DB. A redelivered webhook event will retry it because
        // the idempotency guard above checks !current.oldAssetId — if it's still
        // set, we don't skip, we fall through and try deleteAsset again.
        let cleanedOldAssetId: string | null = current.oldAssetId ?? null;

        if (cleanedOldAssetId) {
          try {
            await deleteAsset(cleanedOldAssetId);
            cleanedOldAssetId = null; // deletion confirmed — clear the reference
          } catch (err) {
            console.error(
              "[mux-webhook] failed to delete superseded asset, will retry on next delivery:",
              current.oldAssetId,
              err,
            );
            // Leave cleanedOldAssetId non-null so the idempotency guard above
            // does not skip the next redelivery of this event.
          }
        }

        await updateWorkoutVideo(
          passthrough.programmeId,
          passthrough.dayId,
          {
            ...current,
            assetId,
            playbackId,
            status: "ready",
            oldAssetId: cleanedOldAssetId, // null if deleted, original value if failed
          },
          payload,
          { draft: false },
        );

        return;
      }

      // ASSET_ERRORED
      if (current.status === "errored") return;

      await updateWorkoutVideo(
        passthrough.programmeId,
        passthrough.dayId,
        { ...current, status: "errored" },
        payload,
        { draft: false },
      );
    },
  );
}
