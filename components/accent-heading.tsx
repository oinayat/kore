type AccentHeadingProps = {
  children: string;
  accentWords?: number;
  className?: string;
};

export function AccentHeading({
  children,
  accentWords = 1,
  className,
}: AccentHeadingProps) {
  const words = children.trim().split(/\s+/);
  const count = Math.min(Math.max(accentWords, 0), words.length);
  const splitIndex = words.length - count;

  return (
    <span className={className}>
      {words.slice(0, splitIndex).join(" ")}
      {splitIndex > 0 && count > 0 && " "}
      {count > 0 && (
        <span className="text-primary">
          {words.slice(splitIndex).join(" ")}
        </span>
      )}
    </span>
  );
}
