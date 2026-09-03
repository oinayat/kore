import type { Payload } from "payload";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MuxWebhookEvent } from "@/lib/mux/webhook";
import { deleteAsset } from "@/lib/mux/asset";
import { handleWebhookEvent } from "./webhook";

// The current webhook deletes the superseded Mux asset on a successful
// replacement. Mock this module so tests never touch the real Mux API (and
// don't need MUX_TOKEN_ID / MUX_TOKEN_SECRET present to load).
vi.mock("@/lib/mux/asset", () => ({ deleteAsset: vi.fn() }));

const mockedDeleteAsset = vi.mocked(deleteAsset);

// Every event carries the same passthrough, which must include `attemptId`.
// `attemptId` is the correctness guard added by the replace flow: an event is
// only applied when it matches the upload attempt on record for the day.
const passthroughData = {
  programmeId: 5,
  dayId: "day-1",
  attemptId: "attempt-1",
};
const passthroughJson = JSON.stringify(passthroughData);

/** Default stored video state. Each test overrides the fields it cares about. */
const baseVideo = {
  uploadId: "up-1",
  assetId: null,
  playbackId: null,
  status: "none",
  attemptId: "attempt-1",
  oldAssetId: null,
};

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

/**
 * Builds a Payload mock that returns a programme with one day's workout whose
 * stored video is `dayVideo`. Also satisfies the `withLock` (kv-lock) layer the
 * webhook wraps its read-modify-write in (find/create/delete on `payload-kv`).
 */
function mockPayload(dayVideo: Record<string, unknown> = {}) {
  const video = { ...baseVideo, ...dayVideo };
  const programme = {
    id: 5,
    phases: [
      {
        id: "phase-1",
        days: [
          {
            id: "day-1",
            workout: { title: "W", isPreview: false, video },
          },
        ],
      },
    ],
  } as never;

  const findByID = vi.fn().mockResolvedValue(programme);
  const update = vi.fn().mockResolvedValue(programme);
  const find = vi.fn().mockResolvedValue({ docs: [] });
  const create = vi.fn().mockResolvedValue({});
  const del = vi.fn().mockResolvedValue({});

  return {
    payload: {
      findByID,
      update,
      find,
      create,
      delete: del,
    } as unknown as Payload,
    findByID,
    update,
    create,
  };
}

function updatedVideo(update: ReturnType<typeof vi.fn>) {
  const call = update.mock.calls[0];
  const phases = call[0].data.phases;
  return phases[0].days[0].workout.video;
}

beforeEach(() => {
  vi.clearAllMocks();
});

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
      ...baseVideo,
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
      ...baseVideo,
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
  it("deletes the superseded asset and clears oldAssetId once the new video is ready", async () => {
    // A replace has fully completed: the new asset's ready event arrives while
    // the old asset is still pending cleanup. The handler deletes the old Mux
    // asset and clears oldAssetId in the same update.
    const { payload, update } = mockPayload({
      assetId: "new-asset",
      status: "uploading",
      oldAssetId: "old-asset",
    });

    await handleWebhookEvent(
      assetReadyEvent({
        id: "new-asset",
        playback_ids: [{ id: "new-playback", policy: "signed" }],
      }),
      payload,
    );

    expect(mockedDeleteAsset).toHaveBeenCalledWith("old-asset");

    const video = updatedVideo(update);
    expect(video).toEqual({
      ...baseVideo,
      assetId: "new-asset",
      playbackId: "new-playback",
      status: "ready",
      oldAssetId: null,
    });
  });

  it("keeps oldAssetId when deleting the superseded asset fails, so a redelivery can retry", async () => {
    mockedDeleteAsset.mockRejectedValueOnce(new Error("mux outage"));

    const { payload, update } = mockPayload({
      assetId: "new-asset",
      status: "uploading",
      oldAssetId: "old-asset",
    });

    await handleWebhookEvent(
      assetReadyEvent({
        id: "new-asset",
        playback_ids: [{ id: "new-playback", policy: "signed" }],
      }),
      payload,
    );

    const video = updatedVideo(update);
    expect(video).toEqual({
      ...baseVideo,
      assetId: "new-asset",
      playbackId: "new-playback",
      status: "ready",
      oldAssetId: "old-asset", // deletion failed — carried forward
    });
  });

  it("retries the pending asset cleanup when a duplicate ready event arrives", async () => {
    // After a failed deletion the doc is status "ready" but oldAssetId is still
    // set. A redelivered ready event must NOT be skipped (idempotency guard
    // checks !oldAssetId) and instead retries deleteAsset, finally clearing it.
    mockedDeleteAsset.mockResolvedValueOnce(undefined);

    const { payload, update } = mockPayload({
      assetId: "new-asset",
      playbackId: "new-playback",
      status: "ready",
      oldAssetId: "old-asset",
    });

    await handleWebhookEvent(
      assetReadyEvent({
        id: "new-asset",
        playback_ids: [{ id: "new-playback", policy: "signed" }],
      }),
      payload,
    );

    expect(mockedDeleteAsset).toHaveBeenCalledWith("old-asset");
    expect(updatedVideo(update)).toEqual({
      ...baseVideo,
      assetId: "new-asset",
      playbackId: "new-playback",
      status: "ready",
      oldAssetId: null,
    });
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
      ...baseVideo,
      assetId: "asset-1",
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
// Attempt correlation guard
// ---------------------------------------------------------------------------

describe("handleWebhookEvent — attempt correlation", () => {
  it("does nothing when the stored attemptId differs from the event's attemptId (stale event)", async () => {
    // A replace has begun (new attempt on record) but this event belongs to an
    // older attempt — it must not touch state even though its asset is "ready".
    const { payload, update } = mockPayload({
      assetId: "new-asset",
      status: "uploading",
      attemptId: "attempt-2", // newer attempt supersedes this event's
    });

    await handleWebhookEvent(assetReadyEvent(), payload);

    expect(update).not.toHaveBeenCalled();
    expect(mockedDeleteAsset).not.toHaveBeenCalled();
  });

  it("does nothing when the passthrough is missing attemptId", async () => {
    // decodePassthrough requires attemptId, so the event is dropped entirely.
    const { payload, update } = mockPayload();

    await handleWebhookEvent(
      assetReadyEvent({
        passthrough: JSON.stringify({ programmeId: 5, dayId: "day-1" }),
      }),
      payload,
    );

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
    const find = vi.fn().mockResolvedValue({ docs: [] });
    const create = vi.fn().mockResolvedValue({});
    const del = vi.fn().mockResolvedValue({});
    const payload = {
      findByID,
      update,
      find,
      create,
      delete: del,
    } as unknown as Payload;

    await handleWebhookEvent(assetReadyEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });
});
