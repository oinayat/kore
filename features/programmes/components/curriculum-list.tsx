import { CheckCircleIcon, LockIcon, PlayIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { cn } from "@/lib/utils";

import type { CurriculumNode } from "../types";

export type CurriculumListProps = {
  items: CurriculumNode[];
  activeDayId?: string | null;
  /** Size variant. "md" is used in the sidebar/drawer; "lg" in the overview. */
  size?: "md" | "lg";
};

function StateIcon({ state }: { state: CurriculumNode["state"] }) {
  if (state === "completed") {
    return (
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-primary-foreground">
        <CheckCircleIcon weight="bold" className="size-3.5" />
      </span>
    );
  }

  if (state === "current") {
    return (
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <PlayIcon weight="fill" className="size-3.5" />
      </span>
    );
  }

  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full border border-border text-muted-foreground">
      <LockIcon weight="bold" className="size-3.5" />
    </span>
  );
}

/**
 * The curriculum list of a programme — phase-grouped workout nodes with their
 * completion state, linking to each learning page.
 *
 * Used by the desktop sidebar and the mobile contents drawer, so the status
 * iconography is defined once here.
 */
export function CurriculumList({
  items,
  activeDayId,
  size = "md",
}: CurriculumListProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        This programme has no workouts yet.
      </p>
    );
  }

  const phases: { title: string; nodes: CurriculumNode[] }[] = [];
  for (const node of items) {
    const existing = phases.find((phase) => phase.title === node.phaseTitle);
    if (existing) {
      existing.nodes.push(node);
    } else {
      phases.push({ title: node.phaseTitle, nodes: [node] });
    }
  }

  return (
    <div className="flex flex-col gap-1">
      {phases.map((phase) => (
        <div key={phase.title} className="flex flex-col gap-1">
          <p
            className={cn(
              size === "lg" ? "px-4 py-2" : "px-3 py-1.5",
              "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground",
            )}
          >
            {phase.title}
          </p>
          {phase.nodes.map((node) => {
            const active = node.dayId === activeDayId;
            return (
              <Link
                key={node.dayId}
                href={node.href}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-lg transition-colors",
                  size === "lg" ? "px-4 py-2.5" : "px-3 py-2",
                  "text-sm",
                  active
                    ? "bg-primary/10 font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <StateIcon state={node.state} />
                <span className="min-w-0 flex-1 truncate">
                  {node.workoutTitle}
                </span>
                {active && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                    Now
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
