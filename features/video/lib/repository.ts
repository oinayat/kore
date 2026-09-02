import "server-only";

import type { Programme } from "@/payload-types";
import type { Payload } from "payload";

import type { StoredWorkoutVideo } from "./types";

type PayloadLike = Pick<Payload, "findByID" | "update">;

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

export async function updateWorkoutVideo(
  programmeId: number,
  dayId: string,
  video: StoredWorkoutVideo,
  payload: PayloadLike,
  options: { draft?: boolean } = {},
): Promise<Programme | null> {
  const programme = await payload.findByID({
    collection: "programmes",
    id: programmeId,
    draft: true, // always read the latest version to build from
    overrideAccess: true,
    depth: 0,
  });

  if (!programme) return null;

  const phases = (programme.phases ?? []).map((phase) => ({
    ...phase,
    days: (phase.days ?? []).map((day) => {
      if (day?.id !== dayId || !day.workout) return day;
      return { ...day, workout: { ...day.workout, video } };
    }),
  }));

  const updated = await payload.update({
    collection: "programmes",
    id: programmeId,
    draft: options.draft ?? false, // <-- defaults to false now
    overrideAccess: true,
    data: { phases },
  });

  return updated as Programme;
}
