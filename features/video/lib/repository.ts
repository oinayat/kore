import "server-only";

import type { Payload } from "payload";
import type { Programme } from "@/payload-types";

import type { StoredWorkoutVideo } from "./types";

type PayloadLike = Pick<Payload, "findByID" | "update">;

/**
 * Reads the video state for a given day within a programme document,
 * or null when the day has no workout.
 */
export function findWorkoutVideo(
  programme: Programme,
  dayId: string,
): StoredWorkoutVideo | null {
  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      if (day?.id === dayId && day.workout) {
        return (day.workout.video ?? {
          status: "none",
        }) as StoredWorkoutVideo;
      }
    }
  }

  return null;
}

/**
 * Persists the workout video state to the current draft of the Programme.
 *
 * The returned document is the exact saved document Payload should use
 * to synchronize the currently open Admin Edit View.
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
    draft: true,
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) {
    return null;
  }

  const phases = (programme.phases ?? []).map((phase) => ({
    ...phase,
    days: (phase.days ?? []).map((day) => {
      if (day?.id !== dayId || !day.workout) {
        return day;
      }

      return {
        ...day,
        workout: {
          ...day.workout,
          video,
        },
      };
    }),
  }));

  const updated = await payload.update({
    collection: "programmes",
    id: programmeId,
    draft: true,
    overrideAccess: true,
    data: {
      phases,
    },
  });

  return updated;
}
