import { describe, expect, it, vi } from "vitest";
import type { Payload } from "payload";

import type { MuxWebhookEvent } from "@/lib/mux/webhook";
import {
  applyAssetEventToVideo,
  handleWebhookEvent,
  passthroughOf,
} from "./webhook";

const readyEvent = (
  overrides: Partial<MuxWebhookEvent["data"]> = {},
): MuxWebhookEvent => ({
  type: "video.asset.ready",
  data: {
    id: "asset-1",
    passthrough: JSON.stringify({ programmeId: 5, dayId: "day-1" }),
    playback_ids: [{ id: "playback-1", policy: "signed" }],
    ...overrides,
  },
});

const createdEvent = (): MuxWebhookEvent => ({
  type: "video.asset.created",
  data: {
    id: "asset-1",
    passthrough: JSON.stringify({ programmeId: 5, dayId: "day-1" }),
  },
});

const erroredEvent = (): MuxWebhookEvent => ({
  type: "video.asset.errored",
  data: {
    id: "asset-1",
    passthrough: JSON.stringify({ programmeId: 5, dayId: "day-1" }),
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

describe("applyAssetEventToVideo", () => {
  it("maps an asset-created event to 'processing' and stores the asset id", () => {
    const result = applyAssetEventToVideo(
      { uploadId: "up-1", status: "uploading" },
      createdEvent(),
    );
    expect(result).toEqual({
      uploadId: "up-1",
      assetId: "asset-1",
      playbackId: null,
      status: "processing",
    });
  });

  it("maps an asset-ready event to 'ready' with playback id", () => {
    const result = applyAssetEventToVideo(
      { assetId: "asset-1", status: "processing" },
      readyEvent(),
    );
    expect(result).toEqual({
      uploadId: null,
      assetId: "asset-1",
      playbackId: "playback-1",
      status: "ready",
    });
  });

  it("is a no-op for a duplicate ready event (already ready)", () => {
    const result = applyAssetEventToVideo(
      { assetId: "asset-1", playbackId: "playback-1", status: "ready" },
      readyEvent(),
    );
    expect(result).toBeNull();
  });

  it("is a no-op for a late created event after ready (no downgrade)", () => {
    const result = applyAssetEventToVideo(
      { assetId: "asset-1", playbackId: "playback-1", status: "ready" },
      createdEvent(),
    );
    expect(result).toBeNull();
  });

  it("maps an asset-errored event to 'errored'", () => {
    const result = applyAssetEventToVideo(
      { status: "processing" },
      erroredEvent(),
    );
    expect(result).toEqual({
      uploadId: null,
      assetId: null,
      playbackId: null,
      status: "errored",
    });
  });

  it("ignores unrelated event types", () => {
    const result = applyAssetEventToVideo(
      { status: "processing" },
      { type: "video.live_stream.idle", data: {} },
    );
    expect(result).toBeNull();
  });
});

describe("passthroughOf", () => {
  it("decodes application identifiers from the event metadata", () => {
    expect(passthroughOf(readyEvent())).toEqual({
      programmeId: 5,
      dayId: "day-1",
    });
  });

  it("returns null when passthrough is missing or malformed", () => {
    expect(passthroughOf(readyEvent({ passthrough: undefined }))).toBeNull();
    expect(passthroughOf(readyEvent({ passthrough: "not json" }))).toBeNull();
  });
});

describe("handleWebhookEvent", () => {
  it("updates the correct day's workout when an asset becomes ready", async () => {
    const { payload, update } = mockPayload({
      status: "processing",
      assetId: "asset-1",
    });

    await handleWebhookEvent(readyEvent(), payload);

    const phases = update.mock.calls[0][0].data.phases;
    const day = phases[0].days[0];
    expect(day.workout.video).toEqual({
      uploadId: null,
      assetId: "asset-1",
      playbackId: "playback-1",
      status: "ready",
    });
  });

  it("is idempotent: a duplicate ready event performs no write", async () => {
    const { payload, update } = mockPayload({
      status: "ready",
      assetId: "asset-1",
      playbackId: "playback-1",
    });

    await handleWebhookEvent(readyEvent(), payload);

    expect(update).not.toHaveBeenCalled();
  });
});
