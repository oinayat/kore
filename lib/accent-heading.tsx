import type { ReactNode } from "react";

/**
 * Highlights an optional accent word within a heading string by placing it on
 * its own line, in italic `text-primary`.
 *
 * Deliberately distinct from the inline `accentWord()` helper in
 * `lib/accent-word.tsx`: this matches the reference Kore section headings
 * (FAQ, testimonials) where the accent word breaks onto its own line and is
 * italicised, rather than being highlighted inline. Case-insensitive match;
 * falls back to the plain text when no accent or no match is given.
 */
export function accentHeading(text: string, accent?: string | null): ReactNode {
  if (text && accent) {
    const idx = text.toLowerCase().indexOf(accent.toLowerCase());
    if (idx !== -1) {
      const before = text.slice(0, idx).trimEnd();
      const matched = text.slice(idx, idx + accent.length);
      const after = text.slice(idx + accent.length);
      return (
        <>
          {before}
          <br />
          <span className="italic text-primary">{matched}</span>
          {after}
        </>
      );
    }
  }

  return text;
}
