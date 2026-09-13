/**
 * A flattened, ordered reference to a workout day within a programme's
 * phase → day → workout tree. `dayId` is the Payload array element `id` that
 * uniquely identifies a day regardless of phase. Workout days (those with a
 * workout group) are the only days that can be completed; rest/mobility days
 * without a workout are informational and never counted.
 */
export type WorkoutDayRef = {
  dayId: string;
  phaseId: string;
  phaseTitle: string;
  dayNumber: number;
  dayTitle: string;
  workoutTitle: string;
  hasVideo: boolean;
};

/**
 * The completion state of a single workout day within a programme.
 */
export type DayState = "completed" | "current" | "locked";

/**
 * Presentation data for a single day in the curriculum (sidebar/drawer).
 */
export type CurriculumNode = {
  dayId: string;
  phaseId: string;
  phaseTitle: string;
  dayNumber: number;
  dayTitle: string;
  workoutTitle: string | null;
  state: DayState;
  href: string;
};

/** Programme-level progress summary, derived from completed workout days. */
export type ProgrammeProgressStats = {
  totalWorkouts: number;
  completedWorkouts: number;
  /** Whole percentage 0–100. */
  percent: number;
  /** Whether every workout day in the programme has been completed. */
  complete: boolean;
};
