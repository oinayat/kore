/**
 * Seed-only programme-progress records.
 *
 * The runtime rule is that `programme-progress` rows are written exclusively
 * through the completeWorkoutAction server action; seeding them directly is
 * the explicitly-flagged demo exception. Day IDs are resolved from the freshly
 * created programmes at seed time and stored as strings (the shape the runtime
 * webhook/UI writes), so the derived "current workout" logic behaves exactly
 * as it would for a real member.
 */
export type ProgressSeed = {
  /** Seed user email (resolved to id at seed time). */
  email: string;
  /** Seed programme key (resolved to id at seed time). */
  programmeKey: string;
  /** How many of the programme's workout days are marked complete, in order. */
  completed: number | "all";
};

export const progressData: ProgressSeed[] = [
  // Sam is mid-way through week 2 of the strength builder (5 of 12 workouts).
  {
    email: "sam@kore.demo",
    programmeKey: "strength-builder",
    completed: 5,
  },
  // Riley is just starting the fat loss kickstart (2 workouts logged).
  {
    email: "riley@kore.demo",
    programmeKey: "fat-loss-kickstart",
    completed: 2,
  },
  // Morgan finished the beginner programme entirely.
  {
    email: "morgan@kore.demo",
    programmeKey: "beginner-basics",
    completed: "all",
  },
  // Casey is deep into the powerlifting prep (6 of 9 workouts logged).
  {
    email: "casey@kore.demo",
    programmeKey: "powerlifting-prep",
    completed: 6,
  },
];
