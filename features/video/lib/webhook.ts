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
  return decodePassthrough(
    typeof event.data.passthrough === "string" ? event.data.passthrough : null,
  );
}

export async function handleWebhookEvent(
  event: MuxWebhookEvent,
  payload: Payload,
): Promise<void> {
  console.log("\n[mux-webhook] ========================================");
  console.log(`[mux-webhook] Event received: ${event.type}`);
  console.log(
    `[mux-webhook] Event data: ${JSON.stringify(event.data, null, 2)}`,
  );

  if (
    event.type !== UPLOAD_ASSET_CREATED &&
    event.type !== ASSET_READY &&
    event.type !== ASSET_ERRORED
  ) {
    console.log(`[mux-webhook] Ignoring event: ${event.type}`);
    console.log("[mux-webhook] ========================================\n");
    return;
  }

  const passthrough = getPassthrough(event);

  console.log("[mux-webhook] Passthrough:", passthrough);

  if (!passthrough) {
    console.warn(`[mux-webhook] Missing passthrough for ${event.type}`);
    console.log("[mux-webhook] ========================================\n");
    return;
  }

  console.log(
    `[mux-webhook] Looking up programme ${passthrough.programmeId}, day ${passthrough.dayId}`,
  );

  const programme = await payload.findByID({
    collection: "programmes",
    id: passthrough.programmeId,
    draft: true,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    console.warn(
      `[mux-webhook] Programme ${passthrough.programmeId} not found`,
    );
    console.log("[mux-webhook] ========================================\n");
    return;
  }

  console.log("[mux-webhook] Programme found:", {
    id: programme.id,
    title: programme.title,
  });

  const current = findWorkoutVideo(programme as Programme, passthrough.dayId);

  console.log("[mux-webhook] Current Payload video state:", current);

  if (!current) {
    console.warn(
      `[mux-webhook] Workout for day ${passthrough.dayId} not found`,
    );
    console.log("[mux-webhook] ========================================\n");
    return;
  }

  if (event.type === UPLOAD_ASSET_CREATED) {
    const assetId = getAssetId(event.data);

    console.log("[mux-webhook] Mux asset created");
    console.log("[mux-webhook] Asset ID:", assetId);
    console.log("[mux-webhook] Current status:", current.status);

    if (!assetId) {
      console.warn("[mux-webhook] video.upload.asset_created missing asset ID");
      console.log("[mux-webhook] ========================================\n");
      return;
    }

    const nextVideo = {
      ...current,
      assetId,
      status: "uploading" as const,
    };

    console.log("[mux-webhook] Saving Payload video state:", nextVideo);

    const updated = await updateWorkoutVideo(
      passthrough.programmeId,
      passthrough.dayId,
      nextVideo,
      payload,
    );

    console.log("[mux-webhook] Payload document updated:", {
      id: updated?.id,
      video: findWorkoutVideo(updated as Programme, passthrough.dayId),
    });

    console.log("[mux-webhook] Waiting for video.asset.ready");
    console.log("[mux-webhook] ========================================\n");

    return;
  }

  if (event.type === ASSET_READY) {
    const assetId = getAssetId(event.data);
    const playbackId = getPlaybackId(event.data);

    console.log("[mux-webhook] Mux asset ready");
    console.log("[mux-webhook] Asset ID:", assetId);
    console.log("[mux-webhook] Playback ID:", playbackId);
    console.log("[mux-webhook] Current status:", current.status);

    if (!assetId || !playbackId) {
      console.warn(
        "[mux-webhook] video.asset.ready missing assetId or playbackId",
      );
      console.log("[mux-webhook] ========================================\n");
      return;
    }

    const nextVideo = {
      ...current,
      assetId,
      playbackId,
      status: "ready" as const,
    };

    console.log("[mux-webhook] Saving Payload video state:", nextVideo);

    const updated = await updateWorkoutVideo(
      passthrough.programmeId,
      passthrough.dayId,
      nextVideo,
      payload,
    );

    console.log("[mux-webhook] Payload document updated:", {
      id: updated?.id,
      video: findWorkoutVideo(updated as Programme, passthrough.dayId),
    });

    console.log("[mux-webhook] Video is READY");
    console.log("[mux-webhook] ========================================\n");

    return;
  }

  console.log("[mux-webhook] Mux asset processing errored");
  console.log("[mux-webhook] Current status:", current.status);

  const nextVideo = {
    ...current,
    status: "errored" as const,
  };

  console.log("[mux-webhook] Saving Payload video state:", nextVideo);

  const updated = await updateWorkoutVideo(
    passthrough.programmeId,
    passthrough.dayId,
    nextVideo,
    payload,
  );

  console.log("[mux-webhook] Payload document updated:", {
    id: updated?.id,
    video: findWorkoutVideo(updated as Programme, passthrough.dayId),
  });

  console.log("[mux-webhook] Video is ERRORED");
  console.log("[mux-webhook] ========================================\n");
}
