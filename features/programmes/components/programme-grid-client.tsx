"use client";

import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";

import {
  PROGRAMME_CATEGORIES,
  type ProgrammeCardData,
  type ProgrammeCategory,
} from "../lib/programme-presentation";
import { ProgrammeCard } from "./programme-card";

type ProgrammeGridClientProps = {
  programmes: ProgrammeCardData[];
};

export function ProgrammeGridClient({ programmes }: ProgrammeGridClientProps) {
  const [filter, setFilter] = useState<ProgrammeCategory>("all");

  const visibleProgrammes = useMemo(() => {
    if (filter === "all") {
      return programmes;
    }

    return programmes.filter((programme) => programme.category === filter);
  }, [filter, programmes]);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {PROGRAMME_CATEGORIES.map((category) => {
          const active = filter === category.key;

          return (
            <button
              key={category.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(category.key)}
              className={cn(
                "rounded-full border px-4 py-2 text-[13px] font-semibold transition-all duration-300",
                active
                  ? "border-volt bg-volt text-volt-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-volt/50 hover:text-foreground",
              )}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {visibleProgrammes.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProgrammes.map((programme) => (
            <ProgrammeCard key={programme.id} programme={programme} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-border p-12 text-center">
          <p className="text-sm text-muted-foreground">
            No programmes are available in this category yet.
          </p>
        </div>
      )}
    </>
  );
}
