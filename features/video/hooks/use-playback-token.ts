"use client";

import { useEffect, useReducer } from "react";

import { fetchPlaybackToken } from "@/features/video/lib/client";

export type PlaybackTokenState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; token: string }
  | { status: "unauthorized" }
  | { status: "not-ready" }
  | { status: "error"; error: string };

type Action =
  | { type: "loading" }
  | { type: "success"; token: string }
  | { type: "unauthorized" }
  | { type: "not-ready" }
  | { type: "error"; error: string };

function reducer(
  _state: PlaybackTokenState,
  action: Action,
): PlaybackTokenState {
  switch (action.type) {
    case "loading":
      return { status: "loading" };
    case "success":
      return { status: "ready", token: action.token };
    case "unauthorized":
      return { status: "unauthorized" };
    case "not-ready":
      return { status: "not-ready" };
    case "error":
      return { status: "error", error: action.error };
  }
}

/**
 * Fetches a short-lived signed Mux playback token for a specific video.
 *
 * `playbackId` is intentionally included in the dependency array alongside
 * `programmeId`/`dayId`: a JWT is scoped to a single Mux playback ID, so
 * replacing a video (which keeps programmeId/dayId the same but changes
 * playbackId) must trigger a fresh token fetch. Omitting it causes the
 * player to present an old token against a new playback ID, which Mux
 * correctly rejects as a playback-id/token mismatch.
 *
 * `skip` allows callers that manage their own ready-state guard (e.g.
 * WorkoutVideo, which checks `status !== "ready"` before rendering) to
 * skip the fetch entirely without conditionally calling the hook.
 *
 * Uses AbortController so superseded requests are cancelled at the network
 * level rather than just having their responses silently discarded.
 */
export function usePlaybackToken(
  programmeId: number,
  dayId: string,
  playbackId: string | null | undefined,
  options?: { skip?: boolean },
): PlaybackTokenState {
  const skip = options?.skip ?? false;

  const [state, dispatch] = useReducer(reducer, { status: "idle" });

  useEffect(() => {
    if (skip || !playbackId) return;

    const controller = new AbortController();
    dispatch({ type: "loading" });

    fetchPlaybackToken(programmeId, dayId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        if (result.ok) {
          dispatch({ type: "success", token: result.token });
          return;
        }

        if (result.status === 401) {
          dispatch({ type: "unauthorized" });
          return;
        }

        if (result.status === 404) {
          dispatch({ type: "not-ready" });
          return;
        }

        dispatch({ type: "error", error: result.error });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;

        dispatch({
          type: "error",
          error: err instanceof Error ? err.message : "Failed to load video",
        });
      });

    return () => controller.abort();
  }, [programmeId, dayId, playbackId, skip]);

  return state;
}
