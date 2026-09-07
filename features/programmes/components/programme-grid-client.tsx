"use client";

import { useMemo, useState } from "react";

import { AccentHeading } from "@/components/accent-heading";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

import {
  PROGRAMME_CATEGORIES,
  type ProgrammeCardData,
  type ProgrammeCategory,
} from "../lib/programme-presentation";
import { ProgrammeCard } from "./programme-card";

type ProgrammeGridClientProps = {
  programmes: ProgrammeCardData[];
  heading?: string | null;
};

export function ProgrammeGridClient({
  programmes,
  heading,
}: ProgrammeGridClientProps) {
  const [filter, setFilter] = useState<ProgrammeCategory>("all");

  const visibleProgrammes = useMemo(() => {
    if (filter === "all") {
      return programmes;
    }

    return programmes.filter((programme) => programme.category === filter);
  }, [filter, programmes]);

  return (
    <>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <Reveal className="max-w-2xl flex-1">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-volt">
            Training programmes
          </div>

          <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.6rem)] font-black uppercase leading-[0.95] tracking-tight">
            {heading ? (
              <AccentHeading accentWords={2}>{heading}</AccentHeading>
            ) : (
              <>
                Find the programme
                <br />
                that fits <span className="italic text-volt">your life.</span>
              </>
            )}
          </h2>

          <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
            Every Kore programme is written by a certified coach, structured for
            real progress, and delivered with video guidance, nutrition targets
            and weekly check-ins.
          </p>
        </Reveal>

        <Reveal delay={120} className="flex-1">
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
        </Reveal>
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
