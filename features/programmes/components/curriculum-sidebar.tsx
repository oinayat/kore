import { cn } from "@/lib/utils";

import type { CurriculumNode } from "../types";
import { CurriculumList } from "./curriculum-list";

type CurriculumSidebarProps = {
  items: CurriculumNode[];
  activeDayId?: string | null;
};

/**
 * Desktop curriculum sidebar — a persistent, phase-grouped list of every
 * workout in programme order with its completion state. The active workout is
 * highlighted. Used only on large screens; mobile uses the curriculum drawer.
 */
export function CurriculumSidebar({
  items,
  activeDayId,
}: CurriculumSidebarProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card px-3 py-4",
        "sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto",
      )}
    >
      <h2 className="flex items-center gap-2 px-3 pb-2 font-heading text-sm font-semibold uppercase tracking-[0.08em]">
        Programme contents
      </h2>
      <CurriculumList items={items} activeDayId={activeDayId} />
    </div>
  );
}
