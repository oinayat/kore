import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

import type { ProgrammeProgressStats } from "../types";

/**
 * Presentational progress bar + summary for a programme, driven by a
 * pre-computed `ProgrammeProgressStats` value (derived in the feature layer,
 * never hardcoded in markup).
 */

type ProgressBarProps = {
  stats: ProgrammeProgressStats;
  /** Optional label shown alongside the bar (defaults to "Complete"). */
  label?: string;
  className?: string;
};

/**
 * A slim, always-visible progress bar used in the programme overview hero.
 */
export function ProgressBar({
  stats,
  label = "Complete",
  className,
}: ProgressBarProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-3 text-sm">
        <span className="font-medium">
          {label}: {stats.completedWorkouts} of {stats.totalWorkouts} workouts
        </span>

        <span className="ml-auto text-muted-foreground tabular-nums">
          {stats.percent}%
        </span>
      </div>

      <Progress
        value={stats.percent}
        aria-label={`${stats.percent}% complete`}
        className="h-2"
      />
    </div>
  );
}
