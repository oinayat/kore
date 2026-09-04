import { useId } from "react";

/**
 * KORE Brand System
 *
 * Static tokens: used in non-DOM contexts (ImageResponse, icon-svg.ts, seed scripts).
 * CSS var tokens: used in DOM-rendered SVG marks — theme-aware via next-themes.
 */

/* ------------------------------------------------------------------ */
/* STATIC BRAND TOKENS (non-DOM / ImageResponse safe)                */
/* ------------------------------------------------------------------ */

export const KORE_BRAND = {
  ink: "#0B0D0E",
  paper: "#F2F3EF",

  volt: {
    primary: "#A6E30C",
    secondary: "#D2FF4E",
    tertiary: "#EEFFB4",
  },

  voltDark: {
    primary: "#7FB800",
    secondary: "#A6E30C",
    tertiary: "#C6F53A",
  },

  surface: {
    dark: "#0C0E10",
    darker: "#050607",
    elevated: "#1B2024",
  },

  glow: "#D2FF4E",
} as const;

export const KORE_STEM = {
  x: 14.5,
  y: 10,
  w: 11,
  h: 44,
  r: 1,
} as const;

export const KORE_CHEVRON =
  "49.5,10 29.5,30 29.5,34 49.5,54 49.5,38.44 43.06,32 49.5,25.56";

/* ------------------------------------------------------------------ */
/* CSS VAR TOKENS (DOM SVG — theme-aware)                            */
/* ------------------------------------------------------------------ */

/**
 * These map to the CSS custom properties defined in base.css.
 * They work in any DOM-rendered SVG because the browser resolves
 * var() at paint time, honouring the active .dark / :root class.
 */
export const KORE_CSS = {
  /** oklch(8.5% …) light / oklch(8.5% …) dark — same ink value */
  ink: "var(--color-ink)",
  /** oklch(95.8% …) — paper, same both modes */
  paper: "var(--color-paper)",
  /** Active volt: oklch(85.7% …) both modes */
  volt: "var(--color-volt)",
  /** Foreground — adapts per mode */
  foreground: "var(--color-foreground)",
  /** Background — adapts per mode */
  background: "var(--color-background)",
  /** Card surface */
  card: "var(--color-card)",
} as const;

/* ------------------------------------------------------------------ */
/* SHARED GEOMETRY                                                    */
/* ------------------------------------------------------------------ */

type GlyphProps = {
  stem?: string;
  chevron?: string;
};

export function KoreGlyphShapes({
  stem = KORE_BRAND.ink,
  chevron = KORE_BRAND.ink,
}: GlyphProps) {
  return (
    <>
      <rect
        x={KORE_STEM.x}
        y={KORE_STEM.y}
        width={KORE_STEM.w}
        height={KORE_STEM.h}
        rx={KORE_STEM.r}
        fill={stem}
      />
      <polygon points={KORE_CHEVRON} fill={chevron} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* TONES                                                              */
/* ------------------------------------------------------------------ */

export type Tone =
  "light" | "dark" | "volt" | "duo-light" | "duo-dark" | "adaptive";

/**
 * "adaptive" tone: stem uses volt gradient, chevron uses --color-foreground.
 * Correct in both light and dark without JS — pure CSS var resolution.
 */
function tonePair(tone: Tone, gradientId: string) {
  switch (tone) {
    case "light":
      return {
        stem: KORE_CSS.paper,
        chevron: KORE_CSS.paper,
      };

    case "dark":
      return {
        stem: KORE_CSS.ink,
        chevron: KORE_CSS.ink,
      };

    case "volt":
      return {
        stem: `url(#${gradientId})`,
        chevron: `url(#${gradientId})`,
      };

    case "duo-light":
      return {
        stem: `url(#${gradientId})`,
        chevron: KORE_CSS.paper,
      };

    case "duo-dark":
      return {
        stem: `url(#${gradientId})`,
        chevron: KORE_CSS.ink,
      };

    case "adaptive":
      return {
        stem: `url(#${gradientId})`,
        chevron: "var(--color-foreground)",
      };
  }
}

/* ------------------------------------------------------------------ */
/* GRADIENTS                                                          */
/* ------------------------------------------------------------------ */

/**
 * Volt gradient using CSS vars — resolves correctly in both modes.
 * The SVG linearGradient stop-color accepts CSS custom properties
 * in all modern browsers.
 */
function KoreVoltGradientAdaptive({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
      {/*
       * We can't use var() inside stop-color reliably across all browsers,
       * so we layer two gradients controlled by currentColor via a CSS class,
       * OR we use the static values and swap via CSS. The safest cross-browser
       * approach: use the static volt values (they're the same in both themes).
       */}
      <stop offset="0%" stopColor={KORE_BRAND.volt.primary} />
      <stop offset="55%" stopColor={KORE_BRAND.volt.secondary} />
      <stop offset="100%" stopColor={KORE_BRAND.volt.tertiary} />
    </linearGradient>
  );
}

/**
 * @deprecated Use KoreVoltGradientAdaptive. Kept for backward compat.
 */
function KoreVoltGradient({
  id,
  dark = false,
}: {
  id: string;
  dark?: boolean;
}) {
  const colors = dark ? KORE_BRAND.voltDark : KORE_BRAND.volt;

  return (
    <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stopColor={colors.primary} />
      <stop offset="55%" stopColor={colors.secondary} />
      <stop offset="100%" stopColor={colors.tertiary} />
    </linearGradient>
  );
}

/* ------------------------------------------------------------------ */
/* SYMBOL                                                             */
/* ------------------------------------------------------------------ */

export function KoreSymbol({
  tone = "adaptive",
  className = "",
  title = "Kore symbol",
}: {
  tone?: Tone;
  className?: string;
  title?: string;
}) {
  const gid = useId().replace(/:/g, "");
  const { stem, chevron } = tonePair(tone, gid);

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <KoreVoltGradientAdaptive id={gid} />
      </defs>
      <KoreGlyphShapes stem={stem} chevron={chevron} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* OUTLINE / GHOST                                                    */
/* ------------------------------------------------------------------ */

export function KoreSymbolOutline({
  className = "",
  strokeWidth = 0.75,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
        <rect
          x={KORE_STEM.x}
          y={KORE_STEM.y}
          width={KORE_STEM.w}
          height={KORE_STEM.h}
          rx={KORE_STEM.r}
        />
        <polygon points={KORE_CHEVRON} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* WORDMARK                                                           */
/* ------------------------------------------------------------------ */

export function KoreWordmark({
  className = "",
  /**
   * Defaults to currentColor so the wordmark inherits the text colour
   * of its container — works in both light and dark automatically.
   */
  fill = "currentColor",
  stem = fill,
  accent = fill,
  title = "Kore",
}: {
  className?: string;
  fill?: string;
  stem?: string;
  accent?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 168 64"
      className={className}
      role="img"
      aria-label={title}
    >
      {/* K */}
      <rect x="0" y="10" width="11" height="44" rx="1" fill={stem} />
      <polygon
        points="33.5,10 13.5,30 13.5,34 33.5,54 33.5,38.44 27.06,32 33.5,25.56"
        fill={accent}
      />
      {/* O */}
      <circle
        cx="63.5"
        cy="32"
        r="16.5"
        fill="none"
        stroke={fill}
        strokeWidth="11"
      />
      {/* R */}
      <rect x="93.5" y="10" width="11" height="44" rx="1" fill={fill} />
      <path
        d="M99 15.5 H113 A9 9 0 0 1 113 33.5 H99"
        fill="none"
        stroke={fill}
        strokeWidth="11"
        strokeLinecap="butt"
      />
      <polygon points="108,29 119,29 127.5,54 116.5,54" fill={fill} />
      {/* E */}
      <rect x="135.5" y="10" width="11" height="44" rx="1" fill={fill} />
      <rect x="135.5" y="10" width="32" height="11" rx="1" fill={fill} />
      <rect x="135.5" y="26.5" width="28" height="11" rx="1" fill={fill} />
      <rect x="135.5" y="43" width="32" height="11" rx="1" fill={fill} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* HORIZONTAL LOCKUP                                                  */
/* ------------------------------------------------------------------ */

export function KoreLockup({
  className = "",
  /**
   * "adaptive" uses CSS vars and works without JS.
   * "light" / "dark" pin the colours regardless of system theme.
   */
  tone = "adaptive",
  title = "Kore",
}: {
  className?: string;
  tone?: "light" | "dark" | "adaptive";
  title?: string;
}) {
  const gid = useId().replace(/:/g, "");

  const ink =
    tone === "adaptive"
      ? KORE_CSS.foreground
      : tone === "light"
        ? KORE_CSS.paper
        : KORE_CSS.ink;

  const useDarkGrad = tone === "dark";

  return (
    <svg
      viewBox="0 0 221 64"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        {tone === "adaptive" ? (
          <KoreVoltGradientAdaptive id={gid} />
        ) : (
          <KoreVoltGradient id={gid} dark={useDarkGrad} />
        )}
      </defs>

      {/* Symbol */}
      <g transform="translate(-14.5 0)">
        <KoreGlyphShapes stem={`url(#${gid})`} chevron={ink} />
      </g>

      {/* Wordmark */}
      <g transform="translate(53 0)">
        <rect x="0" y="10" width="11" height="44" rx="1" fill={ink} />
        <polygon
          points="33.5,10 13.5,30 13.5,34 33.5,54 33.5,38.44 27.06,32 33.5,25.56"
          fill={ink}
        />
        <circle
          cx="63.5"
          cy="32"
          r="16.5"
          fill="none"
          stroke={ink}
          strokeWidth="11"
        />
        <rect x="93.5" y="10" width="11" height="44" rx="1" fill={ink} />
        <path
          d="M99 15.5 H113 A9 9 0 0 1 113 33.5 H99"
          fill="none"
          stroke={ink}
          strokeWidth="11"
          strokeLinecap="butt"
        />
        <polygon points="108,29 119,29 127.5,54 116.5,54" fill={ink} />
        <rect x="135.5" y="10" width="11" height="44" rx="1" fill={ink} />
        <rect x="135.5" y="10" width="32" height="11" rx="1" fill={ink} />
        <rect x="135.5" y="26.5" width="28" height="11" rx="1" fill={ink} />
        <rect x="135.5" y="43" width="32" height="11" rx="1" fill={ink} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* APP ICON — static, used in ImageResponse                          */
/* ------------------------------------------------------------------ */

export function KoreAppIcon({ className = "" }: { className?: string }) {
  const gid = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Kore app icon"
    >
      <defs>
        <linearGradient id={`${gid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={KORE_BRAND.surface.elevated} />
          <stop offset="48%" stopColor={KORE_BRAND.surface.dark} />
          <stop offset="100%" stopColor={KORE_BRAND.surface.darker} />
        </linearGradient>

        <radialGradient id={`${gid}glow`} cx="0.82" cy="0.12" r="0.85">
          <stop offset="0%" stopColor={KORE_BRAND.glow} stopOpacity="0.42" />
          <stop offset="55%" stopColor={KORE_BRAND.glow} stopOpacity="0.06" />
          <stop offset="100%" stopColor={KORE_BRAND.glow} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${gid}volt`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={KORE_BRAND.volt.primary} />
          <stop offset="60%" stopColor={KORE_BRAND.volt.secondary} />
          <stop offset="100%" stopColor={KORE_BRAND.volt.tertiary} />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="14.4" fill={`url(#${gid}bg)`} />
      <rect width="64" height="64" rx="14.4" fill={`url(#${gid}glow)`} />
      <g transform="translate(5.84 5.82) scale(0.818)">
        <KoreGlyphShapes stem={`url(#${gid}volt)`} chevron={KORE_BRAND.paper} />
      </g>
      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="13.9"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.12"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* FAVICON — static, used in ImageResponse                           */
/* ------------------------------------------------------------------ */

export function KoreFavicon({
  className = "",
  rounded = 8,
}: {
  className?: string;
  rounded?: number;
}) {
  const gid = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Kore favicon"
    >
      <defs>
        <KoreVoltGradient id={gid} />
      </defs>

      <rect width="64" height="64" rx={rounded} fill={KORE_BRAND.ink} />
      <g transform="translate(3.2 3.2) scale(0.9)">
        <KoreGlyphShapes stem={`url(#${gid})`} chevron={KORE_BRAND.paper} />
      </g>
    </svg>
  );
}
