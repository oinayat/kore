import "server-only";

import type { Programme } from "@/payload-types";
import { getPayload } from "payload";

import { hasProgrammeEntitlement } from "@/features/billing/access";
import type { CurrentUser } from "@/lib/auth/session";
import { signPlaybackToken } from "@/lib/mux/playback";
import config from "@payload-config";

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

export async function resolvePlayback(
  programmeId: number,
  dayId: string,
  currentUser: CurrentUser | null,
): Promise<PlaybackResult> {
  const payload = await getPayload({ config });

  // Admins/coaches previewing their own unpublished work should see the
  // draft immediately (no publish required). Everyone else (public preview
  // viewers and paying customers) must only ever see the published version —
  // a draft change must never be visible before it's published.
  const isOwner =
    !!currentUser &&
    (currentUser.role === "admin" || currentUser.role === "coach");

  // The Local API bypasses access control by default, so the published-only
  // constraint is stated in the query — and is skipped for staff, whose draft
  // preview is the one intentional draft read in the app.
  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    limit: 1,
    overrideAccess: true,
    depth: 0,
    where: {
      id: { equals: programmeId },
      ...(isOwner ? {} : { _status: { equals: "published" } }),
    },
  });

  const programme = docs[0];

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

  // Public preview — no entitlement check. All Mux assets are `signed`
  // (Option A), so a short-lived token is still required to play the video;
  // this branch simply grants it to anyone.
  if (workout.isPreview) {
    return {
      ok: true,
      playbackId,
      token: await signPlaybackToken(playbackId, TOKEN_OPTIONS),
    };
  }

  // Content owners (admin/coach) may preview any video in the admin,
  // including unpublished drafts (handled by `draft: isOwner` above).
  if (isOwner) {
    return {
      ok: true,
      playbackId,
      token: await signPlaybackToken(playbackId, TOKEN_OPTIONS),
    };
  }

  // Purchased content — must be authenticated AND entitled. Open (free)
  // programmes are entitled to any authenticated member without a purchase.
  if (!currentUser) {
    return { ok: false, reason: "unauthorized" };
  }

  const entitled = await hasProgrammeEntitlement(currentUser.id, programme);
  if (!entitled) {
    return { ok: false, reason: "unauthorized" };
  }

  const token = await signPlaybackToken(playbackId, TOKEN_OPTIONS);

  return { ok: true, playbackId, token };
}

/**
 * Short-lived playback settings. All assets are signed, so these apply to
 * previews, owners, and purchasers alike — the difference between them is
 * who this function grants a token to, not the token itself.
 */
const TOKEN_OPTIONS = {
  maxAgeSeconds: 60 * 60, // token valid 1 hour
  playbackDurationLimit: 60 * 60 * 2, // playback capped at 2 hours
} as const;
