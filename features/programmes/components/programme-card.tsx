import {
  ArrowUpRightIcon,
  ClockIcon,
  FlameIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { ProgrammeCardData } from "../lib/programme-presentation";

type ProgrammeCardProps = {
  programme: ProgrammeCardData;
};

export function ProgrammeCard({ programme }: ProgrammeCardProps) {
  return (
    <Link href={`/programmes/${programme.slug}`} className="group block h-full">
      <Card
        className={cn(
          "flex h-full overflow-hidden rounded-3xl border-border/70 bg-card p-0",
          "transition-all duration-500",
          "hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-2xl hover:shadow-black/20",
        )}
      >
        <div className="relative overflow-visible">
          {programme.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={programme.image}
              alt={programme.imageAlt}
              loading="lazy"
              className="aspect-4/3 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="aspect-4/3 w-full bg-muted" />
          )}

          <div className="absolute inset-0 bg-linear-to-t from-card via-transparent to-transparent" />
          <div className="bg-card absolute left-0 w-full h-3 -bottom-2.5" />

          <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
            <span className="rounded-full bg-background/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground backdrop-blur">
              {programme.duration}
            </span>

            {programme.popular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-primary-foreground">
                <FlameIcon weight="fill" className="size-3" />
                Popular
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-xl font-bold leading-snug tracking-tight">
            {programme.title}
          </h3>

          <div className="mt-2.5 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <ClockIcon className="size-3.5 text-primary" />
            {programme.sessions}
            <span className="text-border">•</span>
            {programme.level}
          </div>

          {programme.tags.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {programme.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
            <div>
              <span className="text-xl font-black">
                {programme.price > 0
                  ? `£${programme.price.toFixed(0)}`
                  : "Free"}
              </span>

              {programme.price > 0 && (
                <span className="ml-1.5 text-xs text-muted-foreground">
                  one-off
                </span>
              )}
            </div>

            <span className="grid size-10 place-items-center rounded-full border border-border text-foreground transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRightIcon className="size-4" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
