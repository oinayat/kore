import { Card } from "@/components/ui/card";
import { SealCheckIcon, TrendUpIcon } from "@phosphor-icons/react/ssr";

type HeroVisualProps = {
  src: string;
  alt: string;
};

export function HeroVisual({ src, alt }: HeroVisualProps) {
  return (
    <div className="relative">
      <Card className="relative overflow-hidden pb-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="aspect-4/5 w-full object-cover" />

        <div
          className="absolute inset-0 bg-linear-to-t from-background/80 via-transparent to-background/10"
          aria-hidden="true"
        />

        {/* In-image workout status */}
        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 rounded-2xl border border-border bg-background/70 px-5 py-4 backdrop-blur-md">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              This week · Block 2 of 3
            </div>

            <div className="mt-1 text-lg font-bold tracking-tight">
              Squat — 4 × 5 @ 87.5%
            </div>
          </div>

          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
            aria-hidden="true"
          >
            <SealCheckIcon className="size-5" />
          </span>
        </div>
      </Card>

      {/* Floating PR card */}
      <Card className="absolute -left-4 top-10 hidden animate-float bg-background/80 p-4 shadow-2xl shadow-black/20 backdrop-blur sm:block md:-left-10">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <TrendUpIcon className="size-3.5 text-primary" aria-hidden="true" />
          <span>Back squat PR</span>
        </div>

        <div className="mt-1.5 text-2xl font-black tracking-tight">
          120 kg
          <span className="ml-2 align-middle text-xs font-bold text-primary">
            +12.5%
          </span>
        </div>
      </Card>

      {/* Floating progress card */}
      <Card className="absolute -right-3 bottom-32 hidden w-60 animate-float-late bg-background/80 p-4 shadow-2xl shadow-black/20 backdrop-blur md:block">
        <div className="flex items-center justify-between gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>Fat Loss Kickstart</span>
          <span className="text-primary">Week 5</span>
        </div>

        <div
          className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Fat Loss Kickstart progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={84}
        >
          <div className="h-full w-[84%] rounded-full bg-primary" />
        </div>

        <div className="mt-2 text-xs text-muted-foreground">
          84% on track — coach check-in today
        </div>
      </Card>
    </div>
  );
}
