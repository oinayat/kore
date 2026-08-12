import { Reveal } from "@/components/reveal";

const stats = [
  {
    value: "12,400+",
    label: "Athletes coached on Kore",
  },
  {
    value: "4.9/5",
    label: "Average coach rating",
  },
  {
    value: "320+",
    label: "Expert-led programmes",
  },
  {
    value: "92%",
    label: "Hit their goal within 12 weeks",
  },
] as const;

export function HeroStats() {
  return (
    <Reveal delay={150}>
      <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-border pt-10 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <div className="text-3xl font-black tracking-tight md:text-4xl">
              {stat.value}
            </div>

            <div className="mt-1.5 text-[13px] font-medium text-muted-foreground">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
