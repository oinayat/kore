import "server-only";

import type { Programme } from "@/payload-types";
import type { Payload } from "payload";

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
  // For video.upload.asset_created, passthrough is inside new_asset_settings.
  // For all asset events, passthrough is directly on data.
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

  const programme = await payload.findByID({
    collection: "programmes",
    id: passthrough.programmeId,
    draft: true,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    return;
  }

  const current = findWorkoutVideo(programme as Programme, passthrough.dayId);

  if (!current) {
    return;
  }

  if (event.type === UPLOAD_ASSET_CREATED) {
    const assetId = getUploadAssetId(event.data);

    if (!assetId) {
      return;
    }

    // Idempotency: if this exact asset is already being tracked as
    // "uploading", a redelivered event would write the same state — skip it.
    if (current.status === "uploading" && current.assetId === assetId) {
      return;
    }

    const nextVideo = {
      ...current,
      assetId,
      playbackId: null,
      status: "uploading" as const,
    };

    await updateWorkoutVideo(
      passthrough.programmeId,
      passthrough.dayId,
      nextVideo,
      payload,
    );

    return;
  }

  if (event.type === ASSET_READY) {
    const assetId = getAssetId(event.data);
    const playbackId = getPlaybackId(event.data);

    if (!assetId || !playbackId) {
      return;
    }

    // Idempotency: if the video is already ready with exactly this asset and
    // playback id, a redelivered event would write identical state — skip it.
    // This also prevents a late-arriving duplicate from re-triggering any
    // side effects added to this branch in future.
    if (
      current.status === "ready" &&
      current.assetId === assetId &&
      current.playbackId === playbackId
    ) {
      return;
    }

    const nextVideo = {
      ...current,
      assetId,
      playbackId,
      status: "ready" as const,
    };

    await updateWorkoutVideo(
      passthrough.programmeId,
      passthrough.dayId,
      nextVideo,
      payload,
    );

    return;
  }

  // ASSET_ERRORED
  // Idempotency: already errored — a redelivered event changes nothing.
  if (current.status === "errored") {
    return;
  }

  const nextVideo = {
    ...current,
    status: "errored" as const,
  };

  await updateWorkoutVideo(
    passthrough.programmeId,
    passthrough.dayId,
    nextVideo,
    payload,
  );
}
