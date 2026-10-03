import { CheckCircleIcon, ClockIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPayload } from "payload";
import { RichText } from "@payloadcms/richtext-lexical/react";

import config from "@payload-config";
import { Prose } from "@/components/prose";
import { hasProgrammeEntitlement } from "@/features/billing/access";
import { CurriculumDrawer } from "@/features/programmes/components/curriculum-drawer";
import { CurriculumSidebar } from "@/features/programmes/components/curriculum-sidebar";
import { MarkComplete } from "@/features/programmes/components/mark-complete";
import { NextPrevNav } from "@/features/programmes/components/next-prev-nav";
import {
  buildCurriculum,
  getDayState,
  getOrCreateProgressIds,
  getWorkoutDays,
} from "@/features/programmes/lib/progress";
import { getCurrentUser } from "@/lib/auth/session";
import WorkoutVideo from "@/features/video/components/workout-video";
import type { Programme } from "@/payload-types";

type ProgrammeDay = NonNullable<
  NonNullable<Programme["phases"]>[number]["days"]
>[number];

type PageProps = {
  params: Promise<{ slug: string; dayId: string }>;
};

export const metadata = {
  title: "Workout",
};

export default async function DashboardProgrammeDayPage({ params }: PageProps) {
  const { slug, dayId } = await params;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const payload = await getPayload({ config });

  // Published-only, explicitly: the Local API bypasses access control by
  // default, so the constraint must be stated in the query. An unpublished
  // programme must never be reachable on the member surface.
  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    limit: 1,
    depth: 3,
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
  });

  const programme = docs[0];
  if (!programme) {
    notFound();
  }

  const hasAccess = await hasProgrammeEntitlement(user.id, programme);
  if (!hasAccess) {
    notFound();
  }

  // Locate the requested day across all phases.
  let targetPhase = "";
  let day: ProgrammeDay | null = null;

  for (const phase of programme.phases ?? []) {
    const found = (phase.days ?? []).find((d) => d.id === dayId);
    if (found) {
      targetPhase = phase.title;
      day = found;
      break;
    }
  }

  if (!day || !day.workout?.title) {
    notFound();
  }

  const workout = day.workout;
  const workoutDays = getWorkoutDays(programme);
  const completedIds = await getOrCreateProgressIds(
    payload,
    user.id,
    programme.id,
  );
  const completedSet = new Set(completedIds);
  const dayState = getDayState(dayId, workoutDays, completedSet);
  const curriculum = buildCurriculum(programme, programme.slug, completedIds);

  return (
    <div className="container mx-auto px-4 py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          href="/dashboard"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          Dashboard
        </Link>
        <span aria-hidden="true" className="text-muted-foreground">
          /
        </span>
        <Link
          href={`/dashboard/programmes/${programme.slug}`}
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          {programme.title}
        </Link>
      </nav>

      <div className="mt-6 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
        <div className="min-w-0">
          <div className="lg:hidden">
            <CurriculumDrawer
              items={curriculum}
              activeDayId={dayId}
              programmeTitle={programme.title}
            />
          </div>

          <div className="mt-4">
            <WorkoutVideo
              programmeId={programme.id}
              dayId={dayId}
              status={workout.video?.status ?? "none"}
              playbackId={workout.video?.playbackId ?? null}
            />
          </div>

          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight">
            {workout.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Day {day.dayNumber} · {day.title} · {targetPhase}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={
                dayState === "completed"
                  ? "inline-flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary-foreground"
                  : dayState === "current"
                    ? "inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-foreground"
                    : "inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground"
              }
            >
              {dayState === "completed" ? (
                <CheckCircleIcon weight="bold" className="size-3.5" />
              ) : (
                <ClockIcon className="size-3.5" />
              )}
              {dayState === "completed"
                ? "Completed"
                : dayState === "current"
                  ? "Up next"
                  : "Locked"}
            </span>

            <MarkComplete
              programmeId={programme.id}
              dayId={dayId}
              initiallyComplete={dayState === "completed"}
              variant="secondary"
            />
          </div>
          {workout.description && (
            <Prose className="mt-6">
              <RichText data={workout.description} />
            </Prose>
          )}

          <section className="mt-8">
            <h2 className="font-heading text-lg font-semibold tracking-tight">
              Exercises
            </h2>
            <div className="mt-4 flex flex-col gap-3">
              {(workout.exercises ?? []).map((prescription) => {
                const exercise =
                  typeof prescription.exercise === "object"
                    ? prescription.exercise
                    : null;
                return (
                  <div
                    key={prescription.id ?? `exercise-${prescription.exercise}`}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-center gap-3">
                      <h3 className="font-heading text-base font-semibold">
                        {exercise?.name ?? "Exercise"}
                      </h3>
                      {typeof exercise?.image === "object" &&
                        exercise.image?.url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={exercise.image.url}
                            alt={exercise.name}
                            className="size-12 shrink-0 rounded-lg object-cover"
                          />
                        )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2 text-sm text-muted-foreground">
                      <span className="rounded-full border border-border px-2.5 py-1">
                        {prescription.sets ?? "—"} sets
                      </span>
                      <span className="rounded-full border border-border px-2.5 py-1">
                        {prescription.reps ?? "—"} reps
                      </span>
                      {prescription.restTime && (
                        <span className="rounded-full border border-border px-2.5 py-1">
                          {prescription.restTime}s rest
                        </span>
                      )}
                    </div>
                    {exercise?.description && (
                      <Prose size="sm" className="mt-3">
                        <RichText data={exercise.description} />
                      </Prose>
                    )}
                  </div>
                );
              })}
              {workout.exercises && workout.exercises.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No exercises listed for this workout yet.
                </p>
              )}
            </div>
          </section>

          <div className="mt-8 flex flex-col gap-3">
            <MarkComplete
              programmeId={programme.id}
              dayId={dayId}
              initiallyComplete={dayState === "completed"}
              variant="primary"
            />
            <p className="text-xs text-muted-foreground">
              Marking this workout complete updates your programme progress.
            </p>
          </div>

          <div className="mt-8">
            <NextPrevNav items={curriculum} currentDayId={dayId} />
          </div>
        </div>

        <div className="hidden lg:block">
          <CurriculumSidebar items={curriculum} activeDayId={dayId} />
        </div>
      </div>
    </div>
  );
}
