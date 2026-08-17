import { describe, expect, it } from "vitest";

import { nextVideoStatus } from "./state";

describe("nextVideoStatus", () => {
  it("walks the happy path none → uploading → processing → ready", () => {
    let status = nextVideoStatus("none", { kind: "upload-started" });
    expect(status).toBe("uploading");

    status = nextVideoStatus(status!, { kind: "asset-created", assetId: "a1" });
    expect(status).toBe("processing");

    status = nextVideoStatus(status!, {
      kind: "asset-ready",
      assetId: "a1",
      playbackId: "p1",
    });
    expect(status).toBe("ready");
  });

  it("always returns upstream on 'upload-started' regardless of prior state", () => {
    expect(nextVideoStatus("errored", { kind: "upload-started" })).toBe(
      "uploading",
    );
    expect(nextVideoStatus("ready", { kind: "upload-started" })).toBe(
      "uploading",
    );
  });

  it("handles upload → errored and processing → errored", () => {
    expect(nextVideoStatus("uploading", { kind: "asset-errored" })).toBe(
      "errored",
    );
    expect(nextVideoStatus("processing", { kind: "asset-errored" })).toBe(
      "errored",
    );
  });

  it("ignores asset-errored when the video is already ready (no downgrade)", () => {
    expect(nextVideoStatus("ready", { kind: "asset-errored" })).toBeNull();
  });

  it("is idempotent for duplicate 'ready' deliveries", () => {
    const result = nextVideoStatus("ready", {
      kind: "asset-ready",
      assetId: "a1",
      playbackId: "p1",
    });
    // Re-asserting ready is a harmless no-op that must not regress.
    expect(result).toBe("ready");
  });

  it("ignores a late 'asset-created' after ready (out-of-order event)", () => {
    expect(
      nextVideoStatus("ready", { kind: "asset-created", assetId: "a1" }),
    ).toBeNull();
  });

  it("ignores 'asset-created' after errored (errored is terminal)", () => {
    expect(
      nextVideoStatus("errored", { kind: "asset-created", assetId: "a1" }),
    ).toBeNull();
  });

  it("ignores 'asset-created' when there was no upload yet", () => {
    expect(
      nextVideoStatus("none", { kind: "asset-created", assetId: "a1" }),
    ).toBeNull();
  });
});
