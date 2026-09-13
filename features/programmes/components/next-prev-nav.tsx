import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import type { CurriculumNode } from "../types";

type NextPrevNavProps = {
  items: CurriculumNode[];
  currentDayId: string;
};

/**
 * Previous / next workout navigation within the flattened programme sequence.
 * The previous link leads to the workout before the current one; the next link
 * to the one after. The next link is disabled when the current workout is the
 * last (per the derived order).
 */
export function NextPrevNav({ items, currentDayId }: NextPrevNavProps) {
  const index = items.findIndex((node) => node.dayId === currentDayId);

  // Wrapped in a button for disabled state when absent.
  if (index < 0) {
    return null;
  }

  const prev = index > 0 ? items[index - 1] : null;
  const next = index < items.length - 1 ? items[index + 1] : null;

  return (
    <nav
      aria-label="Workout navigation"
      className="flex items-center justify-between gap-4"
    >
      {prev ? (
        <Link
          href={prev.href}
          className="group inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-0.5" />
          <span className="flex flex-col items-start">
            <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Previous
            </span>
            <span className="font-medium">{prev.workoutTitle}</span>
          </span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium text-muted-foreground opacity-40">
          <ArrowLeftIcon className="size-4" />
          <span className="flex flex-col items-start">
            <span className="text-[11px] uppercase tracking-widest">
              Previous
            </span>
            <span className="font-medium">Start of programme</span>
          </span>
        </span>
      )}

      {next ? (
        <Link
          href={next.href}
          className="group inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <span className="flex flex-col items-start">
            <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
              Next
            </span>
            <span className="font-medium">{next.workoutTitle}</span>
          </span>
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-sm font-medium text-foreground opacity-40">
          <span className="flex flex-col items-start">
            <span className="text-[11px] uppercase tracking-widest">Next</span>
            <span className="font-medium">Programme complete</span>
          </span>
          <ArrowRightIcon className="size-4" />
        </span>
      )}
    </nav>
  );
}
