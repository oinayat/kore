import type { ProgrammeDay, ProgrammePhase, Workout } from "@/payload-types";

type ProgrammeContentProps = {
  phases: (number | ProgrammePhase)[] | null | undefined;
};

/**
 * Filters a Payload relationship field down to populated documents,
 * discarding raw numeric IDs that were not populated at the requested depth.
 */
function populated<T extends { id: number }>(
  value: (number | T)[] | null | undefined,
): T[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (item): item is T => typeof item === "object" && item !== null,
  );
}

/**
 * Renders the phases → days → workouts structure of a programme.
 * Shared by the public programme page and the member workout viewer.
 */
export default function ProgrammeContent({ phases }: ProgrammeContentProps) {
  const items = populated<ProgrammePhase>(phases);

  if (items.length === 0) {
    return (
      <p className="mt-12 text-muted-foreground">
        This programme has no content yet.
      </p>
    );
  }

  return (
    <div className="mt-12 flex flex-col gap-10">
      {items.map((phase) => {
        const days = populated<ProgrammeDay>(phase.days);

        return (
          <section key={phase.id}>
            <h2 className="text-xl font-semibold">{phase.title}</h2>
            {days.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No days added yet.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-4">
                {days.map((day) => {
                  const workouts = populated<Workout>(day.workouts);

                  return (
                    <div
                      key={day.id}
                      className="rounded-lg border border-border p-5"
                    >
                      <h3 className="font-medium">
                        Day {day.dayNumber}: {day.title}
                      </h3>
                      {workouts.length === 0 ? (
                        <p className="mt-2 text-sm text-muted-foreground">
                          No workouts added yet.
                        </p>
                      ) : (
                        <ul className="mt-3 flex flex-col gap-2">
                          {workouts.map((workout) => (
                            <li
                              key={workout.id}
                              className="text-sm text-muted-foreground"
                            >
                              {workout.title}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
