import "server-only";

import type { Programme } from "@/payload-types";
import type { Payload } from "payload";

import type { MuxWebhookEvent } from "@/lib/mux/webhook";
import { findWorkoutVideo, updateWorkoutVideo } from "./repository";
import { nextVideoStatus, type VideoTransition } from "./state";
import type {
  StoredWorkoutVideo,
  VideoPassthrough,
  VideoStatus,
} from "./types";
import { decodePassthrough } from "./types";

/** The Mux asset webhook types that drive the workout video state machine. */
const ASSET_CREATED = "video.asset.created" as const;
const ASSET_READY = "video.asset.ready" as const;
const ASSET_ERRORED = "video.asset.errored" as const;

type AssetEventData = {
  id?: unknown;
  passthrough?: unknown;
  playback_ids?: unknown;
};

/** Extracts the asset id from the event data, or null when absent. */
function assetIdOf(data: AssetEventData): string | null {
  return typeof data.id === "string" ? data.id : null;
}

/** Extracts the first playback id from the event data, or null when absent. */
function playbackIdOf(data: AssetEventData): string | null {
  if (!Array.isArray(data.playback_ids)) {
    return null;
  }
  for (const playback of data.playback_ids) {
    if (
      typeof playback === "object" &&
      playback !== null &&
      "id" in playback &&
      typeof (playback as { id?: unknown }).id === "string"
    ) {
      return (playback as { id: string }).id;
    }
  }
  return null;
}

/**
 * Applies a verified Mux asset event to a workout's video state, returning the
 * new video value to persist, or `null` when nothing should change.
 *
 * Pure and idempotent: duplicate/out-of-order events resolve to `null` (no
 * write) thanks to {@link nextVideoStatus} (Point 15).
 */
export function applyAssetEventToVideo(
  current: StoredWorkoutVideo,
  event: MuxWebhookEvent,
): StoredWorkoutVideo | null {
  const data = event.data as AssetEventData;
  const assetId = assetIdOf(data);

  let transition: VideoTransition | null = null;
  switch (event.type) {
    case ASSET_CREATED:
      if (!assetId) return null;
      transition = { kind: "asset-created", assetId };
      break;
    case ASSET_READY: {
      const playbackId = playbackIdOf(data);
      if (!assetId || !playbackId) return null;
      transition = { kind: "asset-ready", assetId, playbackId };
      break;
    }
    case ASSET_ERRORED:
      transition = { kind: "asset-errored" };
      break;
    default:
      return null;
  }

  const currentStatus: VideoStatus = current.status ?? "none";
  const nextStatus = nextVideoStatus(currentStatus, transition);

  if (nextStatus === null) {
    // No-op (duplicate or late event) — preserve the current value untouched.
    return null;
  }

  // The transition was accepted but produced the same status (e.g. a
  // duplicate `ready` event). No write is needed — this is what makes the
  // webhook idempotent (Point 15).
  if (nextStatus === currentStatus) {
    return null;
  }

  return {
    uploadId: current.uploadId ?? null,
    assetId:
      transition.kind === "asset-errored" ? (current.assetId ?? null) : assetId,
    playbackId:
      transition.kind === "asset-ready"
        ? (transition as { playbackId: string }).playbackId
        : (current.playbackId ?? null),
    status: nextStatus,
  };
}

/** Parses passthrough metadata from the event data. */
export function passthroughOf(event: MuxWebhookEvent): VideoPassthrough | null {
  const data = event.data as AssetEventData;
  return decodePassthrough(
    typeof data.passthrough === "string" ? data.passthrough : null,
  );
}

/**
 * Handles a verified Mux asset webhook event: reads the application metadata,
 * applies the idempotent state transition, and writes the result back to the
 * correct day's workout in Payload (Point 11 — webhook is the source of truth).
 *
 * Idempotent (Point 15): if the event is a duplicate or arrives out of order,
 * `applyAssetEventToVideo` returns `null` and no write happens.
 */
export async function handleWebhookEvent(
  event: MuxWebhookEvent,
  payload: Payload,
): Promise<void> {
  if (
    event.type !== ASSET_CREATED &&
    event.type !== ASSET_READY &&
    event.type !== ASSET_ERRORED
  ) {
    return;
  }

  const passthrough = passthroughOf(event);
  if (!passthrough) {
    console.warn(
      `[mux-webhook] ${event.type} received without resolvable passthrough metadata; ignoring.`,
    );
    return;
  }

  const current = await payload.findByID({
    collection: "programmes",
    id: passthrough.programmeId,
    overrideAccess: true,
    depth: 0,
  });

  if (!current) {
    console.warn(
      `[mux-webhook] Programme ${passthrough.programmeId} not found; ignoring.`,
    );
    return;
  }

  const currentVideo = findWorkoutVideo(
    current as Programme,
    passthrough.dayId,
  );
  if (!currentVideo) {
    console.warn(
      `[mux-webhook] Day ${passthrough.dayId} has no workout; ignoring.`,
    );
    return;
  }

  const nextState = applyAssetEventToVideo(currentVideo, event);
  if (!nextState) {
    // No-op — duplicate or out-of-order event. Nothing to persist.
    return;
  }

  await updateWorkoutVideo(
    passthrough.programmeId,
    passthrough.dayId,
    nextState,
    payload,
  );
}
