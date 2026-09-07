import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";
import type { HeroBlock } from "@/payload-types";

import Trust from "@/components/trust";
import { ArrowButtonLink } from "@/components/ui/arrow-button-link";
import { resolveHref } from "../../lib/pages";
import { HeroStats } from "../hero/hero-stats";
import { HeroVisual } from "../hero/hero-visual";

type HeroProps = {
  block: HeroBlock;
};

/**
 * Full-width hero with optional background image and a call-to-action link.
 *
 * The component remains server-rendered. Client-side behavior is isolated
 * inside reusable child components such as Reveal.
 */
export default async function Hero({ block }: HeroProps) {
  const href = await resolveHref(block.link);

  const media =
    typeof block.backgroundImage === "object" ? block.backgroundImage : null;

  return (
    <section className="relative overflow-hidden">
      {/* Atmospheric background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-48 right-[-10%] h-140 w-140 rounded-full bg-primary/10 blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-120 w-120 rounded-full bg-muted blur-[120px]" />

        <div
          className="absolute inset-0 opacity-40 mask-[radial-gradient(ellipse_70%_60%_at_50%_35%,black,transparent)]"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in oklch, var(--border) 35%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklch, var(--border) 35%, transparent) 1px, transparent 1px)",
            backgroundSize: "76px 76px",
          }}
        />
      </div>

      <div className="container relative mx-auto px-4 py-24 md:py-32 lg:py-36">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Copy */}
          <div className={cn("lg:col-span-6", media?.url && "lg:text-left")}>
            <Reveal>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-background/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-foreground/80 backdrop-blur">
                <span
                  className="size-1.5 animate-pulse rounded-full bg-primary"
                  aria-hidden="true"
                />
                <span>Built for better results</span>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <h1 className="mt-7 max-w-3xl text-[clamp(2.9rem,7.2vw,5.6rem)] font-black uppercase leading-[0.92] tracking-[-0.02em]">
                {block.heading.split(" ").map((word, index, words) => (
                  <span
                    key={`${word}-${index}`}
                    className={
                      index === words.length - 1 ? "text-volt" : undefined
                    }
                  >
                    {word}
                    {index < words.length - 1 && " "}
                  </span>
                ))}
              </h1>
            </Reveal>

            {block.subtitle && (
              <Reveal delay={180}>
                <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                  {block.subtitle}
                </p>
              </Reveal>
            )}

            {href && block.link?.label && (
              <Reveal delay={270}>
                <div className="mt-9 flex justify-start">
                  <ArrowButtonLink href={href} className="p-6 pr-6!">
                    {block.link.label}
                  </ArrowButtonLink>
                </div>
              </Reveal>
            )}

            <Reveal delay={360} className="mt-9">
              <Trust />
            </Reveal>
          </div>

          {/* Visual */}
          {media?.url && (
            <div className="lg:col-span-6">
              <Reveal delay={200}>
                <HeroVisual
                  src={media.url}
                  alt={
                    media.alt ||
                    "Athlete performing a heavy barbell back squat under dramatic gym lighting"
                  }
                />
              </Reveal>
            </div>
          )}
        </div>

        {/* Stats */}
        <HeroStats />
      </div>
    </section>
  );
}
