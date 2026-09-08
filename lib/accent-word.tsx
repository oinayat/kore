import type { ReactNode } from "react";

/**
 * Highlights an optional accent word within a heading string.
 * Case-insensitive match. Renders the matched word in `text-primary`.
 */
export function accentWord(text: string, accent?: string | null): ReactNode {
  if (!accent) return text;

  const idx = text.toLowerCase().indexOf(accent.toLowerCase());
  if (idx === -1) return text;

  const before = text.slice(0, idx);
  const matched = text.slice(idx, idx + accent.length);
  const after = text.slice(idx + accent.length);

  return (
    <>
      {before}
      <span className="text-primary">{matched}</span>
      {after}
    </>
  );
}
