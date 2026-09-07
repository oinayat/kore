import { Reveal } from "@/components/reveal";
import { Stat } from "@/components/ui/stat";

const stats = [
  {
    target: 12_400,
    decimals: 0,
    suffix: "+",
    label: "Athletes coached on Kore",
  },
  {
    target: 4.9,
    decimals: 1,
    suffix: "/5",
    label: "Average coach rating",
  },
  {
    target: 320,
    decimals: 0,
    suffix: "+",
    label: "Expert-led programmes",
  },
  {
    target: 92,
    decimals: 0,
    suffix: "%",
    label: "Hit their goal within 12 weeks",
  },
] as const;

export function HeroStats() {
  return (
    <Reveal delay={150}>
      <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-border pt-10 lg:grid-cols-4">
        {stats.map((stat) => (
          <Stat
            key={stat.label}
            target={stat.target}
            decimals={stat.decimals}
            suffix={stat.suffix}
            label={stat.label}
          />
        ))}
      </div>
    </Reveal>
  );
}
