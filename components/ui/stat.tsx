"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

export interface StatProps {
  /** Final numeric value the counter should reach. */
  target: number;

  /** Number of decimal places to display. */
  decimals?: number;

  /** Optional text displayed immediately after the value. */
  suffix?: string;

  /** Supporting label displayed below the value. */
  label: string;

  /** Additional classes applied to the root element. */
  className?: string;

  /** Animation duration in milliseconds. */
  duration?: number;

  /** IntersectionObserver visibility threshold. */
  threshold?: number;
}

export function Stat({
  target,
  decimals = 0,
  suffix = "",
  label,
  className,
  duration = 1800,
  threshold = 0.4,
}: StatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    let animationFrame = 0;
    let hasStarted = false;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const finish = () => {
      setValue(target);
    };

    if (prefersReducedMotion) {
      finish();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasStarted) return;

        hasStarted = true;
        observer.disconnect();

        const startTime = performance.now();

        const tick = (currentTime: number) => {
          const progress = Math.min((currentTime - startTime) / duration, 1);

          // Ease-out exponential.
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

          setValue(target * eased);

          if (progress < 1) {
            animationFrame = requestAnimationFrame(tick);
          } else {
            // Ensure the final rendered value is exact.
            setValue(target);
          }
        };

        animationFrame = requestAnimationFrame(tick);
      },
      {
        threshold,
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, [target, duration, threshold]);

  const formatted =
    decimals > 0
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString("en-GB");

  return (
    <div ref={ref} className={cn(className)}>
      <div
        className={cn(
          "font-heading text-3xl font-black tracking-tight text-foreground",
          "md:text-4xl",
        )}
        aria-label={`${formatted}${suffix}`}
      >
        {formatted}
        {suffix && (
          <span className="text-primary" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>

      <div className="mt-1.5 text-[13px] font-medium text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
