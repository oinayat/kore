import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ProseProps = {
  children: ReactNode;
  /**
   * Reading scale:
   * - `default` — long-form copy: legal pages, programme descriptions,
   *   nutrition guide bodies. Headings take the site's uppercase display
   *   voice and carry a top rule so a 17-clause policy stays scannable.
   * - `sm` — dense inline copy: workout and exercise descriptions inside the
   *   dashboard, where full reading size would overwhelm the surrounding
   *   set/rep tables.
   */
  size?: "default" | "sm";
  className?: string;
};

/**
 * Typography wrapper for CMS-authored long-form content (`richText` Lexical
 * output). The renderer emits plain `<h2>`/`<h3>`/`<p>`/`<ul>`, which carry no
 * design of their own — this applies Kore's established typography to them via
 * Tailwind arbitrary variants, so no global CSS utility or typography plugin is
 * needed.
 *
 * Descendant styles are expressed as Tailwind child selectors (`[&_h2]:…`)
 * rather than a `@utility prose` block, which keeps the whole treatment in
 * TypeScript where variants, reuse and IDE search work.
 *
 * Theming is token-only: `text-muted-foreground` for body, `text-foreground`
 * for headings, `border-border` for section rules and `bg-primary`/`text-primary`
 * for list markers and links — the same volt accent used by `Eyebrow`,
 * `volt-dot` and the accent-word helpers.
 */
export function Prose({ children, size = "default", className }: ProseProps) {
  return (
    <div
      className={cn(
        "text-muted-foreground",
        "[&>*+*]:mt-[1.15em]",
        "[&_p]:leading-[1.75]",
        "[&_strong]:font-semibold [&_strong]:text-foreground",
        "[&_em]:italic",
        "[&_a]:text-foreground [&_a]:underline [&_a]:decoration-primary [&_a]:underline-offset-[3px]",

        // Headings — `font-heading` already applies globally to h1–h6 in
        // `@layer base`, so only the display treatment is set here.
        "[&_h2]:font-heading [&_h2]:text-foreground [&_h2]:font-extrabold [&_h2]:uppercase [&_h2]:tracking-[-0.02em] [&_h2]:leading-[1.1]",
        "[&_h3]:font-heading [&_h3]:text-foreground [&_h3]:font-bold [&_h3]:uppercase [&_h3]:tracking-[-0.01em] [&_h3]:leading-[1.2]",
        "[&_h4]:font-heading [&_h4]:text-foreground [&_h4]:font-bold [&_h4]:leading-[1.3]",

        // Lists — volt dot bullet, matching the `volt-dot` brand marker.
        "[&_ul]:list-none [&_ul]:pl-0",
        "[&_ul>li]:relative [&_ul>li]:pl-6 [&_ul>li]:mt-[0.7em]",
        "[&_ul>li::before]:absolute [&_ul>li::before]:left-1 [&_ul>li::before]:top-[0.7em] [&_ul>li::before]:size-1.5 [&_ul>li::before]:rounded-full [&_ul>li::before]:bg-primary [&_ul>li::before]:content-['']",
        "[&_ol]:list-decimal [&_ol]:pl-6",
        "[&_ol>li]:mt-[0.7em] [&_ol>li]:pl-1 [&_ol>li]:marker:font-semibold [&_ol>li]:marker:text-primary",

        "[&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-5 [&_blockquote]:italic",
        "[&_code]:font-mono [&_code]:text-[0.9em]",
        "[&_hr]:border-border",

        size === "default" && [
          "max-w-[68ch]",
          // Section rules between top-level headings; the first is suppressed
          // so the copy doesn't open with a divider.
          "[&>h2]:mt-11 [&>h2]:pt-6 [&>h2]:border-t [&>h2]:border-border",
          "[&>h2]:text-[clamp(1.5rem,2.6vw,2rem)]",
          "[&>h2:first-child]:mt-0 [&>h2:first-child]:pt-0 [&>h2:first-child]:border-t-0",
          "[&>h3]:mt-8 [&>h3]:text-[clamp(1.15rem,1.9vw,1.4rem)]",
          "[&>h3:first-child]:mt-0",
          // Lede — the paragraph opening a section reads at foreground weight.
          "[&>h2+p]:text-foreground [&>h2+p]:text-[1.075em]",
          "[&>h3+p]:text-foreground [&>h3+p]:text-[1.075em]",
        ],
        size === "sm" && [
          "text-sm",
          "max-w-none",
          "[&>h2]:mt-5 [&>h2]:text-base [&>h2]:border-t-0",
          "[&>h3]:mt-4 [&>h3]:text-base",
          "[&>*+*]:mt-[0.9em]",
          "[&_p]:leading-[1.65]",
        ],
        className,
      )}
    >
      {children}
    </div>
  );
}
