type HeroVisualCardProps = {
  label: string;
  value: string;
  detail?: string;
};

export function HeroVisualCard({ label, value, detail }: HeroVisualCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-background/90 p-4 shadow-2xl shadow-black/20 backdrop-blur-md">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </p>

      <p className="mt-1.5 text-2xl font-black tracking-tight">{value}</p>

      {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}
