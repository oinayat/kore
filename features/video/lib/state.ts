import type { VideoStatus } from "./types";

/** A video state transition triggered by a Mux (or local) event. */
export type VideoTransition =
  | { kind: "upload-started" } // a new Direct Upload is being created
  | { kind: "asset-created"; assetId: string } // Mux created the asset (upload complete)
  | { kind: "asset-ready"; assetId: string; playbackId: string } // processing finished
  | { kind: "asset-errored" }; // processing failed

/**
 * Applies a transition to the current status in an **idempotent** way.
 *
 * This is the guarded reducer behind the webhook (Point 15). Mux may deliver
 * the same event more than once, and events can arrive out of order, so the
 * rule is: a workout's video may only ever move forward along the state graph,
 * never backwards.
 *
 * - `ready → ready` (duplicate `ready`) is a no-op.
 * - A late `asset-created` / `asset-errored` arriving after `ready` is a no-op
 *   (an older event must not downgrade a ready video to `processing`/`errored`).
 * - `ready` and `errored` are terminal.
 *
 * Returns the next status, or `null` when the transition is a no-op and the
 * current status should be preserved untouched.
 */
export function nextVideoStatus(
  current: VideoStatus,
  transition: VideoTransition,
): VideoStatus | null {
  switch (transition.kind) {
    case "upload-started":
      // A fresh upload always resets to uploading, regardless of prior state.
      return "uploading";

    case "asset-created":
      // Upload finished → processing. Ignore if already past processing
      // (ready/errored are terminal; a duplicate or late event is a no-op).
      if (current === "uploading") {
        return "processing";
      }
      return null;

    case "asset-ready":
      // Always the final state. Re-asserting ready is harmless (idempotent).
      return "ready";

    case "asset-errored":
      // Processing failed. Allowed from `uploading`, `processing`, or a
      // re-assert from `errored`. Also allowed from `uploading` (upload
      // started but processing never began or failed immediately). Never
      // downgrade an already-ready video.
      if (
        current === "uploading" ||
        current === "processing" ||
        current === "errored"
      ) {
        return "errored";
      }
      // From none this event is unexpected; ignore to be safe.
      return null;
  }
}
