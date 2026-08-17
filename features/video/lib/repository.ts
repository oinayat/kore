import "server-only";

import type { Payload } from "payload";
import type { Programme } from "@/payload-types";

import type { StoredWorkoutVideo } from "./types";

type PayloadLike = Pick<Payload, "findByID" | "update">;

/**
 * Reads the video state for a given day within a programme document,
 * or `null` when the day has no workout (e.g. a rest day).
 */
export function findWorkoutVideo(
  programme: Programme,
  dayId: string,
): StoredWorkoutVideo | null {
  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      if (day?.id === dayId && day.workout) {
        return (day.workout.video ?? { status: "none" }) as StoredWorkoutVideo;
      }
    }
  }
  return null;
}

/**
 * Persists a new video state onto the day's workout within the programme,
 * preserving the rest of the document untouched.
 *
 * Nested array rows are located by their stable Payload row `id` (not array
 * index), so this is safe regardless of other rows being reordered.
 *
 * @returns the updated programme, or `null` if the day could not be resolved.
 */
export async function updateWorkoutVideo(
  programmeId: number,
  dayId: string,
  video: StoredWorkoutVideo,
  payload: PayloadLike,
): Promise<Programme | null> {
  const programme = await payload.findByID({
    collection: "programmes",
    id: programmeId,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    return null;
  }

  const phases = (programme.phases ?? []).map((phase) => ({
    ...(phase as unknown as Record<string, unknown>),
    days: (phase.days ?? []).map((day) =>
      day?.id === dayId && day.workout
        ? {
            ...(day as unknown as Record<string, unknown>),
            workout: { ...day.workout, video },
          }
        : (day as unknown as Record<string, unknown>),
    ),
  }));

  const updated = await payload.update({
    collection: "programmes",
    id: programmeId,
    overrideAccess: true,
    data: { phases: phases as Programme["phases"] },
  });

  return updated;
}
