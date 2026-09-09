"use client";

import { LightningIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";
import type { MarqueeBlock } from "@/payload-types";

type MarqueeProps = {
  block: MarqueeBlock;
};

/**
 * Infinite horizontal marquee with a seamless duplicated track.
 *
 * The track contains two identical halves and animates exactly -50%,
 * allowing the second half to take the first half's position without
 * a visible reset.
 *
 * Includes reduced-motion support and a keyboard-accessible pause control.
 */
export default function Marquee({ block }: MarqueeProps) {
  const items = block.items ?? [];
  const [paused, setPaused] = useState(false);
  const labelId = useId();

  if (items.length === 0) return null;

  // Duplicate the items so both halves have identical content and the
  // -50% animation remains seamless, even with a short item list.
  const repeatedItems = [...items, ...items];

  return (
    <div
      className="relative overflow-hidden border-y border-border bg-card py-5 motion-reduce:overflow-visible motion-reduce:py-8"
      role="region"
      aria-roledescription="ticker"
      aria-labelledby={labelId}
    >
      <span id={labelId} className="sr-only">
        Scrolling list of training themes
      </span>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="absolute top-1/2 right-3 z-10 -translate-y-1/2 rounded-full border border-border bg-background/80 p-1.5 text-muted-foreground backdrop-blur transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:hidden"
      >
        {paused ? (
          <PlayIcon className="size-3.5" weight="fill" aria-hidden="true" />
        ) : (
          <PauseIcon className="size-3.5" weight="fill" aria-hidden="true" />
        )}
        <span className="sr-only">{paused ? "Resume" : "Pause"} scrolling</span>
      </button>

      <div
        className="flex w-max animate-marquee will-change-transform transform-[translateZ(0)] motion-reduce:w-full motion-reduce:animate-none motion-reduce:transform-none"
        style={paused ? { animationPlayState: "paused" } : undefined}
      >
        {[0, 1].map((half) => (
          <div
            key={half}
            aria-hidden={half === 1}
            className={cn(
              "flex shrink-0 items-center",
              half === 1 && "motion-reduce:hidden",
              half === 0 &&
                "motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3",
            )}
          >
            {repeatedItems.map((item, index) => (
              <span
                key={`${half}-${item.id}-${index}`}
                className={cn(
                  "flex items-center gap-6 px-6 font-heading text-sm font-bold tracking-[0.22em] text-muted-foreground uppercase",
                  // Under reduced motion, only show the original items so the static
                  // layout doesn't display the duplicated list.
                  index >= items.length && "motion-reduce:hidden",
                )}
              >
                {item.text}
                <LightningIcon
                  className="size-3.5 fill-primary text-primary motion-reduce:hidden"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
