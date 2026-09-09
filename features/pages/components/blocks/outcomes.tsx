import { Reveal } from "@/components/reveal";
import {
  DEFAULT_OUTCOME_ICON,
  OUTCOME_ICONS,
} from "@/features/outcomes/lib/outcomes-presentation";
import { SectionHeading } from "@/features/pages/components/section-heading";
import type { OutcomesBlock } from "@/payload-types";
import { CheckIcon } from "@phosphor-icons/react/ssr";
import { resolveHref } from "../../lib/pages";

type OutcomesProps = {
  block: OutcomesBlock;
};

export default async function Outcomes({ block }: OutcomesProps) {
  const outcomes = block.outcomes ?? [];
  const exercises = block.exercises ?? [];

  if (outcomes.length === 0) return null;

  const href = await resolveHref(block.link);

  return (
    <section
      id="results"
      className="relative scroll-mt-24 border-y border-border bg-surface/40 py-24 md:py-32"
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionHeading
                eyebrow={block.eyebrow}
                heading={block.heading}
                accent={block.accentWord}
                accentMode="break"
                align="left"
              />

              {block.intro && (
                <Reveal delay={120}>
                  <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
                    {block.intro}
                  </p>
                </Reveal>
              )}

              {block.statValue && (
                <Reveal delay={200}>
                  <div className="mt-8 rounded-2xl border border-border bg-card p-6">
                    <div className="font-heading text-4xl font-black">
                      {block.statValue}
                      <span className="text-primary">%</span>
                    </div>
                    {block.statLabel && (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {block.statLabel}
                      </p>
                    )}
                  </div>
                </Reveal>
              )}

              {href && block.link?.label && (
                <Reveal delay={280}>
                  <a
                    href={href}
                    className="group mt-8 inline-flex items-center gap-3 font-heading text-sm font-bold uppercase tracking-[0.18em] text-primary"
                  >
                    {block.link.label}
                    <span className="grid size-9 place-items-center rounded-full border border-primary/40 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                      <CheckIcon className="size-4.5" />
                    </span>
                  </a>
                </Reveal>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {outcomes.map((outcome, i) => {
                const Icon =
                  OUTCOME_ICONS[outcome.icon ?? ""] ?? DEFAULT_OUTCOME_ICON;
                return (
                  <Reveal
                    key={outcome.id}
                    delay={(i % 2) * 90 + Math.floor(i / 2) * 60}
                  >
                    <div className="group h-full rounded-3xl border border-border bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:border-primary/40">
                      <div className="flex items-center justify-between">
                        <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                          <Icon className="size-5" />
                        </span>
                        <span className="font-heading text-sm font-black text-border">
                          0{i + 1}
                        </span>
                      </div>
                      <h3 className="mt-5 font-heading text-lg font-bold tracking-tight">
                        {outcome.title}
                      </h3>
                      {outcome.description && (
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {outcome.description}
                        </p>
                      )}
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>

        {exercises.length > 0 && (
          <Reveal delay={100}>
            <div className="mt-20 border-t border-border pt-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                {block.libraryLabel && (
                  <h3 className="font-heading text-sm font-bold uppercase tracking-[0.24em] text-muted-foreground">
                    {block.libraryLabel}
                  </h3>
                )}
                <div className="flex flex-wrap gap-2">
                  {exercises.map((exercise) => (
                    <span
                      key={exercise.id}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-[13px] font-medium text-foreground/75 transition-colors duration-300 hover:border-primary/50 hover:text-primary"
                    >
                      <CheckIcon className="size-3.5 text-primary" />
                      {exercise.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
