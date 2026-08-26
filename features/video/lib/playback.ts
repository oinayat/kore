import "server-only";

import { getPayload } from "payload";
import type { Programme } from "@/payload-types";

import config from "@payload-config";
import { hasProgrammeAccess } from "@/features/billing/access";
import type { CurrentUser } from "@/lib/auth/session";
import { signPlaybackToken } from "@/lib/mux/playback";

export type PlaybackResult =
  | { ok: true; playbackId: string; token: string }
  | { ok: false; reason: "not-found" | "not-ready" | "unauthorized" };

type WorkoutVideoMaybe = {
  playbackId?: string | null;
  status?: "none" | "uploading" | "ready" | "errored" | null;
};

/** Reads a day's workout video + isPreview from a programme, or null. */
function findWorkout(
  programme: Programme,
  dayId: string,
): { video: WorkoutVideoMaybe | undefined; isPreview: boolean } | null {
  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      if (day?.id === dayId && day.workout) {
        return {
          video: day.workout.video,
          isPreview: day.workout.isPreview ?? false,
        };
      }
    }
  }
  return null;
}

/**
 * Resolves whether the caller may play a workout's video and, if so, mints a
 * short-lived signed playback token.
 *
 * Kore decides who may watch:
 *  - Preview videos (`isPreview`): no purchase required, but playback is still
 *    protected with a signed Mux token.
 *  - Admin/coach users: may preview any workout video with a signed token.
 *  - Purchased programme videos: require an authenticated user with completed
 *    programme access and return a signed Mux playback token.
 *
 * Mux securely delivers the video after Kore authorizes access.
 * Access is always decided server-side — the client can never supply a token.
 */
export async function resolvePlayback(
  programmeId: number,
  dayId: string,
  currentUser: CurrentUser | null,
): Promise<PlaybackResult> {
  const payload = await getPayload({ config });

  const programme = await payload.findByID({
    collection: "programmes",
    id: programmeId,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    return { ok: false, reason: "not-found" };
  }

  const workout = findWorkout(programme, dayId);
  if (!workout) {
    return { ok: false, reason: "not-found" };
  }

  const video = workout.video;
  const playbackId = video?.playbackId ?? null;
  if (video?.status !== "ready" || !playbackId) {
    return { ok: false, reason: "not-ready" };
  }

  // Public preview — no entitlement, no token.
  if (workout.isPreview) {
    return {
      ok: true,
      playbackId,
      token: await signPlaybackToken(playbackId, TOKEN_OPTIONS),
    };
  }

  // Content owners (admin/coach) may preview any video in the admin.
  if (
    currentUser &&
    (currentUser.role === "admin" || currentUser.role === "coach")
  ) {
    return {
      ok: true,
      playbackId,
      token: await signPlaybackToken(playbackId, TOKEN_OPTIONS),
    };
  }

  // Purchased content — must be authenticated AND entitled.
  if (!currentUser) {
    return { ok: false, reason: "unauthorized" };
  }

  const entitled = await hasProgrammeAccess(currentUser.id, programmeId);
  if (!entitled) {
    return { ok: false, reason: "unauthorized" };
  }

  const token = await signPlaybackToken(playbackId, TOKEN_OPTIONS);

  return { ok: true, playbackId, token };
}

/** Short-lived playback settings for signed (purchased/owner) videos. */
const TOKEN_OPTIONS = {
  maxAgeSeconds: 60 * 60, // token valid 1 hour
  playbackDurationLimit: 60 * 60 * 2, // playback capped at 2 hours
} as const;
