import {
  ArrowRightIcon,
  CheckCircleIcon,
  PlayIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { getPayload } from "payload";

import config from "@payload-config";
import { getProgressRecord } from "@/features/programmes/lib/progress";
import { getAccessibleProgrammes } from "@/features/programmes/queries";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata = {
  title: "Dashboard",
};

/** Renders a lightweight inline progress bar for a dashboard card. */
function miniProgress(percent: number) {
  return (
    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
      <div
        className="h-full bg-primary transition-all"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const programmes = user ? await getAccessibleProgrammes(user.id) : [];

  const payload = await getPayload({ config });

  // Resolve completion percentage per programme (single-record lookup each).
  const progressByProgramme: Record<number, number> = {};
  const workoutCountByProgramme: Record<number, number> = {};
  if (user) {
    for (const programme of programmes) {
      const days =
        programme.phases?.flatMap((phase) =>
          (phase.days ?? []).filter((day) => Boolean(day.workout?.title)),
        ) ?? [];
      workoutCountByProgramme[programme.id] = days.length;

      const record = await getProgressRecord(payload, user.id, programme.id);
      const completed = new Set(
        Array.isArray(record?.completedWorkoutIds)
          ? (record.completedWorkoutIds as unknown[]).filter(
              (id): id is string => typeof id === "string",
            )
          : [],
      );
      const done = days.filter((day) => completed.has(day.id ?? "")).length;
      progressByProgramme[programme.id] =
        days.length > 0 ? Math.round((done / days.length) * 100) : 0;
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        Welcome{user?.name ? `, ${user.name}` : ""}
      </h1>

      <h2 className="mt-8 flex items-center gap-2 text-lg font-semibold tracking-tight">
        My Programmes
        <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
          {programmes.length}
        </span>
      </h2>

      {programmes.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-border bg-card p-10 text-center">
          <p className="text-muted-foreground">
            You haven&apos;t purchased any programmes yet.
          </p>
          <Link
            href="/programmes"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Browse Programmes
            <ArrowRightIcon weight="bold" className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {programmes.map((programme) => {
            const percent = progressByProgramme[programme.id] ?? 0;
            const total = workoutCountByProgramme[programme.id] ?? 0;
            const complete = total > 0 && percent === 100;
            return (
              <Link
                key={programme.id}
                href={`/dashboard/programmes/${programme.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40 hover:bg-accent/40"
              >
                <h3 className="text-lg font-semibold group-hover:underline">
                  {programme.title}
                </h3>

                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-black tabular-nums">{percent}%</span>
                  <span>·</span>
                  <span>{total} workouts</span>
                </div>

                <div className="mt-4">{miniProgress(percent)}</div>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                    {complete ? (
                      <>
                        <CheckCircleIcon weight="bold" className="size-4" />
                        Completed
                      </>
                    ) : (
                      <>
                        <PlayIcon weight="fill" className="size-4" />
                        {percent > 0 ? "Continue" : "Start"}
                      </>
                    )}
                  </span>
                  <ArrowRightIcon
                    weight="bold"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
