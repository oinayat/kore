"use server";

import { getPayload } from "payload";

import config from "@payload-config";
import { hasProgrammeEntitlement } from "@/features/billing/access";
import { getCurrentUser } from "@/lib/auth/session";
import { mutation } from "@/lib/demo/action";

import type { ProgrammeProgressStats, WorkoutDayRef } from "./types";
import {
  computeProgressStats,
  getWorkoutDays,
  markWorkoutComplete,
} from "./lib/progress";

export type CompleteWorkoutState = {
  completedWorkoutIds: string[];
  stats: ProgrammeProgressStats;
  error: string | null;
};

const initialState: CompleteWorkoutState = {
  completedWorkoutIds: [],
  stats: {
    totalWorkouts: 0,
    completedWorkouts: 0,
    percent: 0,
    complete: false,
  },
  error: null,
};

/**
 * Marks a workout day as complete for the authenticated customer, persisting
 * the result to the `programme-progress` collection.
 *
 * This is the only write path for customer progress: it verifies the caller is
 * an authenticated customer entitled to the programme (a completed purchase,
 * or an open/free programme), and that the day is a real workout day within
 * it. It never trusts client-supplied ownership or entitlement state.
 *
 * Action-state contract for `useActionState`:
 *   prevState — the previous result (ignored; completion is idempotent)
 *   formData  — must contain `programmeId` and `dayId`
 */
export async function completeWorkoutAction(
  _prevState: CompleteWorkoutState,
  formData: FormData,
): Promise<CompleteWorkoutState> {
  const rawProgrammeId = Number(formData.get("programmeId"));
  const rawDayId = formData.get("dayId");

  if (
    !Number.isInteger(rawProgrammeId) ||
    rawProgrammeId <= 0 ||
    typeof rawDayId !== "string" ||
    rawDayId.length === 0
  ) {
    return { ...initialState, error: "Missing workout details." };
  }

  const programmeId = rawProgrammeId;
  const dayId = rawDayId;

  const user = await getCurrentUser();
  if (!user) {
    return { ...initialState, error: "You must be signed in." };
  }

  const payload = await getPayload({ config });

  // Re-read the programme so entitlement and the requested day are validated
  // against the live published structure (never trust a stale client dayId).
  // Published-only: the Local API bypasses access control by default, so the
  // constraint must be stated in the query.
  const { docs } = await payload.find({
    collection: "programmes",
    limit: 1,
    draft: false,
    depth: 1,
    where: {
      id: { equals: programmeId },
      _status: { equals: "published" },
    },
  });
  const programme = docs[0];

  if (!programme) {
    return { ...initialState, error: "Programme not found." };
  }

  // Entitlement is re-verified server-side against the live document: a
  // completed purchase, or an open/free programme.
  const entitled = await hasProgrammeEntitlement(user.id, programme);
  if (!entitled) {
    return {
      ...initialState,
      error: "You don't have access to this programme.",
    };
  }

  const workoutDays = getWorkoutDays(programme);
  if (!workoutDays.some((day: WorkoutDayRef) => day.dayId === dayId)) {
    return { ...initialState, error: "Workout not found." };
  }

  // The persist runs through the `mutation()` demo chokepoint: in demo mode
  // the visitor gets a friendly "not saved" error and nothing is written —
  // even though the demoMode plugin would also throw at the data layer.
  const result = await mutation("workout completion", () =>
    markWorkoutComplete(payload, user.id, programmeId, dayId),
  )();

  if (!result.ok) {
    return { ...initialState, error: result.error };
  }

  const completedWorkoutIds = result.data;

  const stats = computeProgressStats(workoutDays, completedWorkoutIds);

  return {
    completedWorkoutIds,
    stats,
    error: null,
  };
}
