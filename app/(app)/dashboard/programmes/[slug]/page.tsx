import {
  ArrowRightIcon,
  CheckCircleIcon,
  PlayIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPayload } from "payload";
import { RichText } from "@payloadcms/richtext-lexical/react";

import config from "@payload-config";
import { Prose } from "@/components/prose";
import { hasProgrammeEntitlement } from "@/features/billing/access";
import { CurriculumDrawer } from "@/features/programmes/components/curriculum-drawer";
import { CurriculumSidebar } from "@/features/programmes/components/curriculum-sidebar";
import { ProgressBar } from "@/features/programmes/components/programme-progress";
import {
  buildCurriculum,
  computeProgressStats,
  getCurrentWorkout,
  getOrCreateProgressIds,
  getWorkoutDays,
} from "@/features/programmes/lib/progress";
import { getCurrentUser } from "@/lib/auth/session";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const metadata = {
  title: "Programme",
};

/**
 * Program overview — the customer's landing page for a purchased programme.
 * Shows the programme hero, an overall progress bar, a Resume/Start/Completed
 * CTA (driven by the derived "current" workout), the programme description,
 * and the persistent curriculum (sidebar on desktop, drawer on mobile).
 * Access is enforced server-side via `hasProgrammeAccess` (same rule as the
 * workout viewer); progress is scoped to the authenticated user.
 */
export default async function DashboardProgrammePage({ params }: PageProps) {
  const { slug } = await params;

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
    depth: 2,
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

  const workoutDays = getWorkoutDays(programme);
  const completedIds = await getOrCreateProgressIds(
    payload,
    user.id,
    programme.id,
  );
  const stats = computeProgressStats(workoutDays, completedIds);
  const current = getCurrentWorkout(workoutDays, completedIds);
  const curriculum = buildCurriculum(programme, programme.slug, completedIds);

  const cover =
    typeof programme.coverImage === "object" && programme.coverImage?.url
      ? programme.coverImage
      : null;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
        <div className="min-w-0">
          {/* Hero */}
          <header className="flex flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-card md:flex-row">
            <div className="w-full shrink-0 md:w-72">
              {cover?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cover.url}
                  alt={cover.alt}
                  className="aspect-4/3 h-full w-full object-cover"
                />
              ) : (
                <div className="aspect-4/3 w-full bg-muted" />
              )}
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {programme.phases?.length ?? 0} phases · {stats.totalWorkouts}{" "}
                workouts
              </p>
              <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight">
                {programme.title}
              </h1>

              {stats.totalWorkouts > 0 && (
                <div className="mt-4">
                  <ProgressBar stats={stats} />
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {stats.complete ? (
                  <Link
                    href={curriculum.length > 0 ? curriculum[0].href : "#"}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
                  >
                    <CheckCircleIcon weight="bold" className="size-4" />
                    Programme complete
                  </Link>
                ) : current ? (
                  <Link
                    href={`/dashboard/programmes/${programme.slug}/${current.dayId}`}
                    className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
                  >
                    <PlayIcon weight="fill" className="size-4" />
                    {stats.completedWorkouts > 0 ? "Resume" : "Start"} ·{" "}
                    {current.workoutTitle}
                    <ArrowRightIcon
                      weight="bold"
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No workouts added yet.
                  </p>
                )}
              </div>
            </div>
          </header>

          {programme.description && (
            <Prose className="mt-8">
              <RichText data={programme.description} />
            </Prose>
          )}

          <div className="mt-10 lg:hidden">
            <CurriculumDrawer
              items={curriculum}
              activeDayId={current?.dayId}
              programmeTitle={programme.title}
            />
          </div>
        </div>

        <div className="hidden lg:block">
          <CurriculumSidebar items={curriculum} activeDayId={current?.dayId} />
        </div>
      </div>
    </div>
  );
}
