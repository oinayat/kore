import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";
import type { HeroBlock } from "@/payload-types";

import Trust from "@/components/trust";
import { ArrowButtonLink } from "@/components/ui/arrow-button-link";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { accentWord } from "@/lib/accent-word";
import { resolveHref } from "../../lib/pages";
import { HeroStats } from "../hero/hero-stats";
import { HeroVisual } from "../hero/hero-visual";

type HeroProps = {
  block: HeroBlock;
};

/**
 * The hero's atmospheric backdrop — glows plus a faint grid, drawn behind the
 * copy. Handed to `Section` as its `decoration` so `inset-0` measures against
 * the band rather than the content column.
 */
function HeroAtmosphere() {
  return (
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
  );
}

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
    <Section className="overflow-hidden" decoration={<HeroAtmosphere />}>
      <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Copy */}
        <div className={cn("lg:col-span-6", media?.url && "lg:text-left")}>
          <Reveal>
            <Eyebrow variant="pill">
              {block.eyebrow ?? "Built for better results"}
            </Eyebrow>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="mt-7 max-w-3xl text-[clamp(2.9rem,7.2vw,5.6rem)] font-black uppercase leading-[0.92] tracking-[-0.02em]">
              {accentWord(block.heading, block.accentWord)}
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
    </Section>
  );
}
