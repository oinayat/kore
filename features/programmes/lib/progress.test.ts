import { describe, expect, it } from "vitest";

import type { Programme } from "@/payload-types";

import {
  buildCurriculum,
  computeProgressStats,
  getCurrentWorkout,
  getDayState,
  getWorkoutDays,
  normalizeCompletedIds,
} from "./progress";

function makeProgramme(
  days: { id: string; title: string; workout?: string; video?: string }[],
): Programme {
  return {
    id: 1,
    title: "Test Programme",
    slug: "test-programme",
    price: 0,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    phases: [
      {
        id: "phase-1",
        title: "Phase 1",
        days: days.map((day, index) => ({
          id: day.id,
          title: day.title,
          dayNumber: index + 1,
          workout: day.workout
            ? {
                title: day.workout,
                video: {
                  status: day.video ?? "none",
                },
              }
            : undefined,
        })),
      },
    ],
  } as unknown as Programme;
}

describe("getWorkoutDays", () => {
  it("returns only days that carry a workout, in order", () => {
    const programme = makeProgramme([
      { id: "d1", title: "Day 1", workout: "Upper A", video: "ready" },
      { id: "d2", title: "Rest Day" },
      { id: "d3", title: "Day 3", workout: "Lower A" },
    ]);

    const days = getWorkoutDays(programme);

    expect(days.map((d) => d.dayId)).toEqual(["d1", "d3"]);
    expect(days[0].hasVideo).toBe(true);
    expect(days[1].hasVideo).toBe(false);
  });

  it("returns an empty array when there are no workouts", () => {
    const programme = makeProgramme([
      { id: "d1", title: "Rest Day" },
      { id: "d2", title: "Rest Day 2" },
    ]);
    expect(getWorkoutDays(programme)).toEqual([]);
  });
});

describe("normalizeCompletedIds", () => {
  const days = [{ dayId: "a" }, { dayId: "b" }] as unknown as ReturnType<
    typeof getWorkoutDays
  >;

  it("drops unknown, duplicate, and non-string entries", () => {
    expect(normalizeCompletedIds(days, ["a", "a", "z", 1, null, "b"])).toEqual([
      "a",
      "b",
    ]);
  });

  it("returns [] for non-array input", () => {
    expect(normalizeCompletedIds(days, null)).toEqual([]);
    expect(normalizeCompletedIds(days, "a")).toEqual([]);
  });
});

describe("getDayState", () => {
  const days = [
    { dayId: "a" },
    { dayId: "b" },
    { dayId: "c" },
  ] as unknown as ReturnType<typeof getWorkoutDays>;

  it("marks nothing completed / first is current", () => {
    expect(getDayState("a", days, new Set())).toBe("current");
    expect(getDayState("b", days, new Set())).toBe("locked");
  });

  it("advances current to the first incomplete workout", () => {
    const completed = new Set(["a"]);
    expect(getDayState("a", days, completed)).toBe("completed");
    expect(getDayState("b", days, completed)).toBe("current");
    expect(getDayState("c", days, completed)).toBe("locked");
  });

  it("marks everything locked once fully complete", () => {
    const completed = new Set(["a", "b", "c"]);
    expect(getDayState("b", days, completed)).toBe("completed");
  });
});

describe("computeProgressStats", () => {
  const days = [
    { dayId: "a" },
    { dayId: "b" },
    { dayId: "c" },
  ] as unknown as ReturnType<typeof getWorkoutDays>;

  it("computes percentage and completion", () => {
    const stats = computeProgressStats(days, ["a", "b"]);
    expect(stats.totalWorkouts).toBe(3);
    expect(stats.completedWorkouts).toBe(2);
    expect(stats.percent).toBe(67);
    expect(stats.complete).toBe(false);
  });

  it("is complete when all workouts are done", () => {
    const stats = computeProgressStats(days, ["a", "b", "c"]);
    expect(stats.complete).toBe(true);
    expect(stats.percent).toBe(100);
  });

  it("handles empty programmes without dividing by zero", () => {
    const stats = computeProgressStats([], []);
    expect(stats.totalWorkouts).toBe(0);
    expect(stats.percent).toBe(0);
    expect(stats.complete).toBe(false);
  });
});

describe("getCurrentWorkout", () => {
  const days = [{ dayId: "a" }, { dayId: "b" }] as unknown as ReturnType<
    typeof getWorkoutDays
  >;

  it("returns the first incomplete workout", () => {
    expect(getCurrentWorkout(days, [])?.dayId).toBe("a");
    expect(getCurrentWorkout(days, ["a"])?.dayId).toBe("b");
  });

  it("returns null when complete or empty", () => {
    expect(getCurrentWorkout(days, ["a", "b"])).toBeNull();
    expect(getCurrentWorkout([], [])).toBeNull();
  });
});

describe("buildCurriculum", () => {
  it("builds ordered nodes with correct state and href", () => {
    const programme = makeProgramme([
      { id: "d1", title: "Day 1", workout: "Upper A" },
      { id: "d2", title: "Day 2", workout: "Lower A" },
    ]);

    const nodes = buildCurriculum(programme, "test-programme", ["d1"]);

    expect(nodes).toHaveLength(2);
    expect(nodes[0].state).toBe("completed");
    expect(nodes[1].state).toBe("current");
    expect(nodes[0].href).toBe("/dashboard/programmes/test-programme/d1");
  });
});
