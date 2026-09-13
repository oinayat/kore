import "server-only";

import { getPayload } from "payload";

import type { Programme } from "@/payload-types";

import type {
  CurriculumNode,
  DayState,
  ProgrammeProgressStats,
  WorkoutDayRef,
} from "../types";

/**
 * Returns the flattened, ordered list of all "workout days" in a programme —
 * i.e. days that carry a `workout` group (a training session). Days without a
 * workout (rest/mobility-only days) are informational and never counted toward
 * progress.
 */
export function getWorkoutDays(programme: Programme): WorkoutDayRef[] {
  const days: WorkoutDayRef[] = [];

  for (const phase of programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      const workout = day.workout;
      if (!workout?.title) {
        continue;
      }

      days.push({
        dayId: day.id ?? "",
        phaseId: phase.id ?? "",
        phaseTitle: phase.title,
        dayNumber: day.dayNumber,
        dayTitle: day.title,
        workoutTitle: workout.title,
        hasVideo: workout.video?.status === "ready",
      });
    }
  }

  return days;
}

/**
 * The set of workout day IDs to treat as completed. Unknown or stale IDs are
 * filtered out so a completed ID that no longer maps to an existing workout
 * cannot inflate progress or produce phantom "current" states. The result is
 * deduplicated and order-preserving.
 */
export function normalizeCompletedIds(
  days: WorkoutDayRef[],
  completedIds: unknown,
): string[] {
  const valid = new Set(days.map((day) => day.dayId));
  const seen = new Set<string>();
  const normalized: string[] = [];

  if (!Array.isArray(completedIds)) {
    return normalized;
  }

  for (const id of completedIds) {
    if (typeof id === "string" && valid.has(id) && !seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }

  return normalized;
}

/**
 * Derives the completion state ("completed" | "current" | "locked") for a
 * single workout day. The first workout day not in the completed set is
 * "current" — the point where the customer should resume. Everything before
 * it is "completed", everything after it is "locked".
 */
export function getDayState(
  dayId: string,
  days: WorkoutDayRef[],
  completed: Set<string>,
): DayState {
  if (completed.has(dayId)) {
    return "completed";
  }

  for (const workout of days) {
    if (completed.has(workout.dayId)) {
      continue;
    }
    // First incomplete workout in sequence.
    return workout.dayId === dayId ? "current" : "locked";
  }

  // Every workout is completed.
  return "locked";
}

/**
 * Builds the ordered curriculum nodes used by the sidebar and mobile drawer.
 * Each node carries its derived state and the route to its learning page.
 */
export function buildCurriculum(
  programme: Programme,
  slug: string,
  completedIds: string[],
  phases?: Programme["phases"],
): CurriculumNode[] {
  const days = getWorkoutDays(programme);
  const completed = new Set(normalizeCompletedIds(days, completedIds));

  const nodes: CurriculumNode[] = [];

  for (const phase of phases ?? programme.phases ?? []) {
    for (const day of phase.days ?? []) {
      const workout = day.workout;
      if (!workout?.title) {
        continue;
      }

      nodes.push({
        dayId: day.id ?? "",
        phaseId: phase.id ?? "",
        phaseTitle: phase.title,
        dayNumber: day.dayNumber,
        dayTitle: day.title,
        workoutTitle: workout.title,
        state: getDayState(day.id ?? "", days, completed),
        href: `/dashboard/programmes/${slug}/${day.id ?? ""}`,
      });
    }
  }

  return nodes;
}
/**
 * Computes the programme-level progress summary from the set of workout days
 * and the completed IDs.
 */
export function computeProgressStats(
  days: WorkoutDayRef[],
  completedIds: string[],
): ProgrammeProgressStats {
  const totalWorkouts = days.length;
  const completedSet = new Set(normalizeCompletedIds(days, completedIds));
  const completedWorkouts = days.filter((day) =>
    completedSet.has(day.dayId),
  ).length;

  const percent =
    totalWorkouts === 0
      ? 0
      : Math.round((completedWorkouts / totalWorkouts) * 100);

  return {
    totalWorkouts,
    completedWorkouts,
    percent,
    complete: totalWorkouts > 0 && completedWorkouts === totalWorkouts,
  };
}

/**
 * The "current" workout — the first incomplete workout in programme sequence.
 * Returns null when every workout is complete (or the programme has none).
 * This drives the Resume / Continue CTA.
 */
export function getCurrentWorkout(
  days: WorkoutDayRef[],
  completedIds: string[],
): WorkoutDayRef | null {
  const completed = new Set(normalizeCompletedIds(days, completedIds));

  for (const workout of days) {
    if (!completed.has(workout.dayId)) {
      return workout;
    }
  }

  return null;
}

/**
 * Groups an ordered curriculum into phases, preserving array order. Phases
 * appear once (in first-seen order) with their workout nodes in order.
 */
export function groupCurriculumByPhase(
  items: CurriculumNode[],
): { title: string; nodes: CurriculumNode[] }[] {
  const phases: { title: string; nodes: CurriculumNode[] }[] = [];

  for (const node of items) {
    const existing = phases.find((phase) => phase.title === node.phaseTitle);
    if (existing) {
      existing.nodes.push(node);
    } else {
      phases.push({ title: node.phaseTitle, nodes: [node] });
    }
  }

  return phases;
}
/* ----------------------------------------------------------------------- */
/* Persistence                                                            */
/* ----------------------------------------------------------------------- */

type ProgressDocument = {
  id: number;
  completedWorkoutIds?: unknown;
  updatedAt: string;
};

/** A slice of the Payload client with `find`, `create`, and `update`. */
export type ProgressPayload = Pick<
  Awaited<ReturnType<typeof getPayload>>,
  "find" | "create" | "update"
>;

/**
 * Reads the single progress record for a (customer, programme) pair, if any.
 *
 * Server-side only. The `programme-progress` collection's access is scoped by
 * `isSelf`, but because these calls run inside a server action with
 * `overrideAccess`, the query is always scoped by `user` explicitly — the
 * authenticated user id is the only owner we ever read or write.
 */
export async function getProgressRecord(
  payload: ProgressPayload,
  userId: number,
  programmeId: number,
): Promise<ProgressDocument | null> {
  const { docs } = await payload.find({
    collection: "programme-progress",
    overrideAccess: true,
    limit: 1,
    depth: 0,
    where: {
      and: [
        { user: { equals: userId } },
        { programme: { equals: programmeId } },
      ],
    },
  });

  return docs.length > 0 ? (docs[0] as ProgressDocument) : null;
}

/**
 * Reads (and if absent, creates) the progress record for a customer and
 * programme, returning the normalized completed workout day IDs.
 */
export async function getOrCreateProgressIds(
  payload: ProgressPayload,
  userId: number,
  programmeId: number,
): Promise<string[]> {
  const existing = await getProgressRecord(payload, userId, programmeId);

  if (!existing) {
    await payload.create({
      collection: "programme-progress",
      overrideAccess: true,
      data: {
        user: userId,
        programme: programmeId,
        completedWorkoutIds: [],
      },
    });
    return [];
  }

  return Array.isArray(existing.completedWorkoutIds)
    ? (existing.completedWorkoutIds as unknown[]).filter(
        (id): id is string => typeof id === "string",
      )
    : [];
}

/**
 * Marks a workout day as complete for a customer + programme, appending the
 * day ID if not already present. Returns the updated, normalized completed
 * IDs. No-op when the day is already complete.
 */
export async function markWorkoutComplete(
  payload: ProgressPayload,
  userId: number,
  programmeId: number,
  dayId: string,
): Promise<string[]> {
  const existing = await getProgressRecord(payload, userId, programmeId);

  const current: string[] = existing
    ? Array.isArray(existing.completedWorkoutIds)
      ? (existing.completedWorkoutIds as unknown[]).filter(
          (id): id is string => typeof id === "string",
        )
      : []
    : [];

  if (current.includes(dayId)) {
    return current;
  }

  const next = [...current, dayId];

  if (existing) {
    await payload.update({
      collection: "programme-progress",
      id: existing.id,
      overrideAccess: true,
      data: { completedWorkoutIds: next },
    });
  } else {
    await payload.create({
      collection: "programme-progress",
      overrideAccess: true,
      data: {
        user: userId,
        programme: programmeId,
        completedWorkoutIds: next,
      },
    });
  }

  return next;
}
