import { KORE_BRAND, KORE_CHEVRON, KORE_STEM } from "./marks";

export default function createKoreIconSvg() {
  const svg = `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="64"
      height="64"
      viewBox="0 0 64 64"
    >
      <defs>
        <linearGradient
          id="bg"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop
            offset="0%"
            stop-color="${KORE_BRAND.surface.elevated}"
          />
          <stop
            offset="48%"
            stop-color="${KORE_BRAND.surface.dark}"
          />
          <stop
            offset="100%"
            stop-color="${KORE_BRAND.surface.darker}"
          />
        </linearGradient>

        <linearGradient
          id="volt"
          x1="0"
          y1="1"
          x2="1"
          y2="0"
        >
          <stop
            offset="0%"
            stop-color="${KORE_BRAND.volt.primary}"
          />
          <stop
            offset="60%"
            stop-color="${KORE_BRAND.volt.secondary}"
          />
          <stop
            offset="100%"
            stop-color="${KORE_BRAND.volt.tertiary}"
          />
        </linearGradient>

        <radialGradient
          id="glow"
          cx="0.82"
          cy="0.12"
          r="0.85"
        >
          <stop
            offset="0%"
            stop-color="${KORE_BRAND.glow}"
            stop-opacity="0.42"
          />
          <stop
            offset="55%"
            stop-color="${KORE_BRAND.glow}"
            stop-opacity="0.06"
          />
          <stop
            offset="100%"
            stop-color="${KORE_BRAND.glow}"
            stop-opacity="0"
          />
        </radialGradient>
      </defs>

      <rect
        width="64"
        height="64"
        rx="14.4"
        fill="url(#bg)"
      />

      <rect
        width="64"
        height="64"
        rx="14.4"
        fill="url(#glow)"
      />

      <g transform="translate(5.84 5.82) scale(0.818)">
        <rect
          x="${KORE_STEM.x}"
          y="${KORE_STEM.y}"
          width="${KORE_STEM.w}"
          height="${KORE_STEM.h}"
          rx="${KORE_STEM.r}"
          fill="url(#volt)"
        />

        <polygon
          points="${KORE_CHEVRON}"
          fill="${KORE_BRAND.paper}"
        />
      </g>

      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="13.9"
        fill="none"
        stroke="#FFFFFF"
        stroke-opacity="0.12"
      />
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
