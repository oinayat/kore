import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";

import type { MuxWebhookEvent } from "@/lib/mux/webhook";
import { handleWebhookEvent } from "./webhook";

const passthroughJson = JSON.stringify({ programmeId: 5, dayId: "day-1" });

const uploadAssetCreatedEvent = (
  overrides: Partial<MuxWebhookEvent["data"]> = {},
): MuxWebhookEvent => ({
  type: "video.upload.asset_created",
  data: {
    id: "upload-1",
    asset_id: "asset-1",
    new_asset_settings: {
      passthrough: passthroughJson,
      playback_policies: ["signed"],
    },
    ...overrides,
  },
});

const assetReadyEvent = (
  overrides: Partial<MuxWebhookEvent["data"]> = {},
): MuxWebhookEvent => ({
  type: "video.asset.ready",
  data: {
    id: "asset-1",
    passthrough: passthroughJson,
    playback_ids: [{ id: "playback-1", policy: "signed" }],
    ...overrides,
  },
});

const assetErroredEvent = (
  overrides: Partial<MuxWebhookEvent["data"]> = {},
): MuxWebhookEvent => ({
  type: "video.asset.errored",
  data: {
    id: "asset-1",
    passthrough: passthroughJson,
    ...overrides,
  },
});

/** Builds a minimal Payload mock that returns a programme with one day's workout. */
function mockPayload(dayVideo: Record<string, unknown>) {
  const programme = {
    id: 5,
    phases: [
      {
        id: "phase-1",
        days: [
          {
            id: "day-1",
            workout: { title: "W", isPreview: false, video: dayVideo },
          },
        ],
      },
    ],
  } as never;

  const findByID = vi.fn().mockResolvedValue(programme);
  const update = vi.fn().mockResolvedValue(programme);

  return {
    payload: { findByID, update, find: vi.fn() } as unknown as Payload,
    findByID,
    update,
  };
}

function updatedVideo(update: ReturnType<typeof vi.fn>) {
  const phases = update.mock.calls[0][0].data.phases;
  return phases[0].days[0].workout.video;
}

// ---------------------------------------------------------------------------
// video.upload.asset_created
// ---------------------------------------------------------------------------

describe("handleWebhookEvent — video.upload.asset_created", () => {
  it("stores the new asset id, clears the old playback id, and sets status to 'uploading'", async () => {
    const { payload, update } = mockPayload({
      uploadId: "up-1",
      assetId: null,
      playbackId: "stale-playback-id",
      status: "none",
    });

    await handleWebhookEvent(uploadAssetCreatedEvent(), payload);

    expect(update).toHaveBeenCalledTimes(1);
    expect(updatedVideo(update)).toEqual({
      uploadId: "up-1",
      assetId: "asset-1",
      playbackId: null,
      status: "uploading",
    });
  });

  it("reads the passthrough from new_asset_settings, not data.passthrough", async () => {
    // video.upload.asset_created carries passthrough nested under
    // new_asset_settings, not at data.passthrough like the asset.* events.
    const { payload, update } = mockPayload({ status: "none" });

    const event = uploadAssetCreatedEvent();
    expect(event.data.passthrough).toBeUndefined();

    await handleWebhookEvent(event, payload);

    expect(update).toHaveBeenCalledTimes(1);
  });

  it("uses asset_id, not the upload id at data.id, as the stored assetId", async () => {
    const { payload, update } = mockPayload({ status: "none" });

    await handleWebhookEvent(
      uploadAssetCreatedEvent({ id: "upload-xyz", asset_id: "asset-xyz" }),
      payload,
    );

    expect(updatedVideo(update).assetId).toBe("asset-xyz");
  });

  it("does nothing when asset_id is missing", async () => {
    const { payload, update } = mockPayload({ status: "none" });

    await handleWebhookEvent(
      uploadAssetCreatedEvent({ asset_id: undefined }),
      payload,
    );

    expect(update).not.toHaveBeenCalled();
  });

  it("is idempotent: a duplicate delivery for the same asset skips the write", async () => {
    const { payload, update } = mockPayload({
      uploadId: "up-1",
      assetId: "asset-1",
      playbackId: null,
      status: "uploading",
    });

    await handleWebhookEvent(uploadAssetCreatedEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });

  it("is not idempotent for a different asset id — a replace in progress", async () => {
    // If a second upload starts (Replace Video), the new asset_id will differ
    // from whatever assetId is currently stored. The event should be applied.
    const { payload, update } = mockPayload({
      assetId: "old-asset",
      playbackId: null,
      status: "uploading",
    });

    await handleWebhookEvent(
      uploadAssetCreatedEvent({ asset_id: "new-asset" }),
      payload,
    );

    expect(update).toHaveBeenCalledTimes(1);
    expect(updatedVideo(update).assetId).toBe("new-asset");
  });
});

// ---------------------------------------------------------------------------
// video.asset.ready
// ---------------------------------------------------------------------------

describe("handleWebhookEvent — video.asset.ready", () => {
  it("stores the asset id, playback id, and sets status to 'ready'", async () => {
    const { payload, update } = mockPayload({
      uploadId: null,
      assetId: "asset-1",
      playbackId: null,
      status: "uploading",
    });

    await handleWebhookEvent(assetReadyEvent(), payload);

    expect(updatedVideo(update)).toEqual({
      uploadId: null,
      assetId: "asset-1",
      playbackId: "playback-1",
      status: "ready",
    });
  });

  it("is idempotent: a duplicate ready event for the same asset and playback id skips the write", async () => {
    const { payload, update } = mockPayload({
      uploadId: null,
      assetId: "asset-1",
      playbackId: "playback-1",
      status: "ready",
    });

    await handleWebhookEvent(assetReadyEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });

  it("is not idempotent for a different asset id — applies the new ready state", async () => {
    // If a replace happened and the new asset is now ready, the stored assetId
    // will differ — the event must be applied even though status is "ready".
    const { payload, update } = mockPayload({
      assetId: "old-asset",
      playbackId: "old-playback",
      status: "ready",
    });

    await handleWebhookEvent(
      assetReadyEvent({
        id: "new-asset",
        playback_ids: [{ id: "new-playback", policy: "signed" }],
      }),
      payload,
    );

    expect(update).toHaveBeenCalledTimes(1);
    expect(updatedVideo(update)).toMatchObject({
      assetId: "new-asset",
      playbackId: "new-playback",
      status: "ready",
    });
  });

  it("does nothing when the asset id is missing", async () => {
    const { payload, update } = mockPayload({ status: "uploading" });

    await handleWebhookEvent(assetReadyEvent({ id: undefined }), payload);

    expect(update).not.toHaveBeenCalled();
  });

  it("does nothing when no playback id is present", async () => {
    const { payload, update } = mockPayload({ status: "uploading" });

    await handleWebhookEvent(assetReadyEvent({ playback_ids: [] }), payload);

    expect(update).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// video.asset.errored
// ---------------------------------------------------------------------------

describe("handleWebhookEvent — video.asset.errored", () => {
  it("sets status to 'errored' without touching other fields", async () => {
    const { payload, update } = mockPayload({
      uploadId: "up-1",
      assetId: "asset-1",
      playbackId: null,
      status: "uploading",
    });

    await handleWebhookEvent(assetErroredEvent(), payload);

    expect(updatedVideo(update)).toEqual({
      uploadId: "up-1",
      assetId: "asset-1",
      playbackId: null,
      status: "errored",
    });
  });

  it("is idempotent: a duplicate errored event skips the write", async () => {
    const { payload, update } = mockPayload({
      assetId: "asset-1",
      status: "errored",
    });

    await handleWebhookEvent(assetErroredEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Ignored and invalid input
// ---------------------------------------------------------------------------

describe("handleWebhookEvent — ignored or invalid input", () => {
  it("ignores video.asset.created (only video.upload.asset_created is handled)", async () => {
    const { payload, update } = mockPayload({ status: "none" });

    await handleWebhookEvent(
      { type: "video.asset.created", data: { passthrough: passthroughJson } },
      payload,
    );

    expect(update).not.toHaveBeenCalled();
  });

  it("ignores unrelated event types entirely", async () => {
    const { payload, update } = mockPayload({ status: "none" });

    await handleWebhookEvent(
      { type: "video.live_stream.idle", data: {} },
      payload,
    );

    expect(update).not.toHaveBeenCalled();
  });

  it("does nothing when passthrough is missing", async () => {
    const { payload, update } = mockPayload({ status: "none" });

    await handleWebhookEvent(
      assetReadyEvent({ passthrough: undefined }),
      payload,
    );

    expect(update).not.toHaveBeenCalled();
  });

  it("does nothing when passthrough is malformed JSON", async () => {
    const { payload, update } = mockPayload({ status: "none" });

    await handleWebhookEvent(
      assetReadyEvent({ passthrough: "not json" }),
      payload,
    );

    expect(update).not.toHaveBeenCalled();
  });

  it("does nothing when the programme is not found", async () => {
    const { payload, update, findByID } = mockPayload({ status: "none" });
    findByID.mockResolvedValueOnce(null);

    await handleWebhookEvent(assetReadyEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });

  it("does nothing when the day's workout is not found", async () => {
    const programme = {
      id: 5,
      phases: [
        {
          id: "phase-1",
          days: [{ id: "different-day", workout: { video: {} } }],
        },
      ],
    } as never;

    const findByID = vi.fn().mockResolvedValue(programme);
    const update = vi.fn();
    const payload = { findByID, update, find: vi.fn() } as unknown as Payload;

    await handleWebhookEvent(assetReadyEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });
});
