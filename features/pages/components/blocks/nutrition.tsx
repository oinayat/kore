import {
  BowlSteamIcon,
  BreadIcon,
  DropIcon,
  EggIcon,
  FlameIcon,
  KnifeIcon,
  OrangeIcon,
  TimerIcon,
} from "@phosphor-icons/react/ssr";
import type { ComponentType } from "react";

import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SectionHeading } from "@/features/pages/components/section-heading";
import type { NutritionBlock } from "@/payload-types";

type NutritionProps = {
  block: NutritionBlock;
};

/** Maps a topic icon select value to its Phosphor icon. */
const TOPIC_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  knife: KnifeIcon,
  bowl: BowlSteamIcon,
  drop: DropIcon,
  flame: FlameIcon,
  recovery: OrangeIcon,
  timer: TimerIcon,
  bread: BreadIcon,
  egg: EggIcon,
};

const DEFAULT_ICON = KnifeIcon;

/**
 * Nutrition editorial split-section matching the reference Kore design: an
 * image with a floating "today's targets" stat card (volt progress bars), a
 * heading + intro, a grid of nutrition-topic icon tiles (volt on hover), and
 * a "sample day" panel of example meals.
 *
 * Server-rendered: the only animation is CSS (hover fill, `animate-float`)
 * plus the shared `Reveal` scroll-fade, so no client half is needed.
 */
export default function Nutrition({ block }: NutritionProps) {
  const media =
    typeof block.image === "object" && block.image ? block.image : null;

  const topics = block.topics ?? [];
  const targets = block.targets ?? [];
  const meals = block.sampleMeals ?? [];

  return (
    <section
      id="nutrition"
      className="relative scroll-mt-24 overflow-hidden py-24 md:py-32"
    >
      {/* Decorative volt glow */}
      <div
        className="pointer-events-none absolute right-[-15%] top-1/3 h-125 w-125 rounded-full bg-primary/6 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto container px-4 md:px-6">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Image + floating stat card */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            {media?.url && (
              <Reveal>
                <div className="relative">
                  <div className="overflow-hidden rounded-4xl border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={media.url}
                      alt={block.imageAlt || media.alt || ""}
                      loading="lazy"
                      className="aspect-4/5 w-full object-cover transition-transform duration-700 hover:scale-103"
                    />
                  </div>
                  {targets.length > 0 && (
                    <div className="absolute -bottom-6 left-1/2 w-[88%] -translate-x-1/2 animate-float rounded-2xl border border-border bg-surface/95 p-5 shadow-2xl shadow-black/50 backdrop-blur">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <span>{block.targetsLabel || "Today's targets"}</span>
                        <span className="text-primary">
                          {block.targetsMeta || "Set by coach"}
                        </span>
                      </div>
                      <div className="mt-3 flex items-end gap-5">
                        {targets.map((target) => (
                          <div key={target.id} className="flex-1">
                            <div className="font-heading text-xl font-black">
                              {target.value}
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{
                                  width: `${Math.min(Math.max(target.percent ?? 0, 0), 100)}%`,
                                }}
                              />
                            </div>
                            <div className="mt-0.5 text-[10px] font-semibold text-muted-foreground">
                              {target.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Reveal>
            )}
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <SectionHeading
              eyebrow={block.eyebrow}
              heading={block.heading}
              accent={block.accentWord}
              align="left"
            >
              {block.intro && (
                <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
                  {block.intro}
                </p>
              )}
            </SectionHeading>

            {topics.length > 0 && (
              <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {topics.map((topic, i) => {
                  const Icon = TOPIC_ICONS[topic.icon ?? ""] ?? DEFAULT_ICON;
                  return (
                    <Reveal key={topic.id} delay={i * 60}>
                      <div className="group flex items-start gap-4">
                        <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-surface text-primary transition-colors duration-300 group-hover:border-primary/50 group-hover:bg-primary group-hover:text-primary-foreground">
                          <Icon className="size-4.5" />
                        </span>
                        <div>
                          <h3 className="font-heading text-[15px] font-bold tracking-tight">
                            {topic.title}
                          </h3>
                          {topic.description && (
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                              {topic.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sample day */}
        {meals.length > 0 && (
          <Reveal delay={100}>
            <div className="mt-24 rounded-4xl border border-border bg-surface/60 p-8 md:p-10">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  {block.sampleLabel && <Eyebrow>{block.sampleLabel}</Eyebrow>}
                  {block.sampleTitle && (
                    <h3 className="mt-4 font-heading text-2xl font-black uppercase tracking-tight md:text-3xl">
                      {block.sampleTitle}
                    </h3>
                  )}
                </div>
                {block.sampleIntro && (
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {block.sampleIntro}
                  </p>
                )}
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="rounded-2xl border border-border bg-surface-elevated p-5 transition-colors duration-300 hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-sm font-black text-primary">
                        {meal.time}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                        {meal.meal}
                      </span>
                    </div>
                    <p className="mt-3 font-heading text-[15px] font-bold leading-snug">
                      {meal.item}
                    </p>
                    {meal.macro && (
                      <p className="mt-2 text-xs font-semibold text-muted-foreground">
                        {meal.macro}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
