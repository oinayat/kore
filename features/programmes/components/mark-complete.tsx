"use client";

import { CheckCircleIcon } from "@phosphor-icons/react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { completeWorkoutAction, type CompleteWorkoutState } from "../actions";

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

type MarkCompleteProps = {
  programmeId: number;
  dayId: string;
  /** Whether this workout is already marked complete. */
  initiallyComplete: boolean;
  /** Renders a full-width primary CTA (workout page) vs a compact secondary. */
  variant?: "primary" | "secondary";
  className?: string;
};

/**
 * Client "Complete workout" control.
 *
 * Submits the day id through `completeWorkoutAction` via `useActionState` on a
 * server-action-bound form. Once a completion is confirmed the button turns
 * into a "Completed" state and is disabled. If the workout is already complete
 * when the page loads, it renders the completed state immediately.
 */
export function MarkComplete({
  programmeId,
  dayId,
  initiallyComplete,
  variant = "primary",
  className,
}: MarkCompleteProps) {
  const [state, formAction, pending] = useActionState(
    completeWorkoutAction,
    initialState,
  );

  const complete =
    initiallyComplete || state.completedWorkoutIds.includes(dayId);

  if (complete) {
    return (
      <Button
        type="button"
        variant="secondary"
        disabled
        className={cn("w-full", className)}
        aria-label="Workout completed"
      >
        <CheckCircleIcon weight="bold" className="size-4" />
        Workout completed
      </Button>
    );
  }

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="programmeId" value={String(programmeId)} />
      <input type="hidden" name="dayId" value={dayId} />
      <Button
        type="submit"
        variant={variant === "primary" ? "default" : "outline"}
        className={cn("w-full", className)}
        disabled={pending}
      >
        {pending ? "Saving…" : "Complete workout"}
      </Button>
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
