import type { Programme } from "@/payload-types";

import WorkoutVideo from "@/features/video/components/workout-video";

type ProgrammePhase = NonNullable<Programme["phases"]>[number];

type ProgrammeContentProps = {
  programmeId: number;
  phases: Programme["phases"];
};

/**
 * Renders the phases → days → workouts structure of a programme, including
 * each workout's video (via the clean `<WorkoutVideo>` abstraction).
 * Shared by the public programme page and the member workout viewer.
 */
export default function ProgrammeContent({
  programmeId,
  phases,
}: ProgrammeContentProps) {
  const items = phases ?? [];

  if (items.length === 0) {
    return (
      <p className="mt-12 text-muted-foreground">
        This programme has no content yet.
      </p>
    );
  }

  return (
    <div className="mt-12 flex flex-col gap-10">
      {items.map((phase: ProgrammePhase) => {
        const days = phase.days ?? [];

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
                  const workout = day.workout;

                  return (
                    <div
                      key={day.id}
                      className="rounded-lg border border-border p-5"
                    >
                      <h3 className="font-medium">
                        Day {day.dayNumber}: {day.title}
                      </h3>

                      {!workout ? (
                        <p className="mt-2 text-sm text-muted-foreground">
                          No workout added yet.
                        </p>
                      ) : (
                        <>
                          <p className="mt-3 text-sm text-muted-foreground">
                            {workout.title}
                          </p>

                          <div className="mt-4">
                            <WorkoutVideo
                              programmeId={programmeId}
                              dayId={day.id ?? ""}
                              status={workout.video?.status ?? "none"}
                              playbackId={workout.video?.playbackId ?? null}
                            />
                          </div>
                        </>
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
