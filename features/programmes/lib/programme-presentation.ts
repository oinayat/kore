import type { Programme } from "@/payload-types";

import { formatMinorAmount } from "@/lib/currency";

export const PROGRAMME_CATEGORIES = [
  { key: "all", label: "All programmes" },
  { key: "strength", label: "Strength" },
  { key: "fatloss", label: "Fat loss" },
  { key: "mobility", label: "Mobility" },
  { key: "powerlifting", label: "Powerlifting" },
  { key: "home", label: "Home" },
  { key: "beginner", label: "Beginner" },
  { key: "postnatal", label: "Postnatal" },
  { key: "busy", label: "Busy pro" },
] as const;

export type ProgrammeCategory = (typeof PROGRAMME_CATEGORIES)[number]["key"];

type ProgrammeEnrichment = {
  category: Exclude<ProgrammeCategory, "all">;
  level: string;
  tags: string[];
  popular?: boolean;
};

const PROGRAMME_ENRICHMENT: Record<string, ProgrammeEnrichment> = {
  "12-week-strength-builder": {
    category: "strength",
    level: "Intermediate",
    tags: ["Strength", "Muscle", "Gym"],
    popular: true,
  },
  "8-week-fat-loss-kickstart": {
    category: "fatloss",
    level: "Intermediate",
    tags: ["Fat loss", "Conditioning"],
    popular: true,
  },
  "mobility-recovery-foundations": {
    category: "mobility",
    level: "All levels",
    tags: ["Mobility", "Recovery"],
  },
  "advanced-powerlifting-prep": {
    category: "powerlifting",
    level: "Advanced",
    tags: ["Powerlifting", "Strength"],
  },
  "4-week-home-workout-starter": {
    category: "home",
    level: "Beginner",
    tags: ["Home", "Full body"],
  },
  "beginner-full-body-basics": {
    category: "beginner",
    level: "Beginner",
    tags: ["Beginner", "Full body"],
  },
  "postnatal-return-to-fitness": {
    category: "postnatal",
    level: "Beginner",
    tags: ["Low impact", "Recovery"],
  },
  "busy-professional-20-minute-workouts": {
    category: "busy",
    level: "All levels",
    tags: ["20 minutes", "Full body"],
  },
};

/**
 * Sales-page taglines keyed by slug.
 *
 * PRESENTATION-LAYER STOPGAP — same category as `PROGRAMME_ENRICHMENT` above:
 * the CMS `Programmes` collection has no tagline field, so this exists purely
 * to avoid shipping an empty hero on the detail page. Replace with a real CMS
 * field when the coach needs to edit it.
 */
const PROGRAMME_TAGLINES: Record<string, string> = {
  "12-week-strength-builder":
    "Three progressive blocks that take your squat, bench and deadlift from stuck to consistently stronger.",
  "8-week-fat-loss-kickstart":
    "Two months of structured training and simple nutrition targets that fit around a real life.",
  "mobility-recovery-foundations":
    "Daily mobility and recovery work to undo desk posture, reduce niggles and move without restriction.",
  "advanced-powerlifting-prep":
    "A peaking block for lifters chasing a competition total, with heavy singles and accessory volume.",
  "4-week-home-workout-starter":
    "Minimal equipment, four weeks, and a clear entry point into structured training from home.",
  "beginner-full-body-basics":
    "Learn the movements that matter with full-body sessions that build confidence before load.",
  "postnatal-return-to-fitness":
    "Low-impact, progressive rebuilding of core and pelvic floor strength at your own pace.",
  "busy-professional-20-minute-workouts":
    "Twenty focused minutes, four days a week — built for people whose calendar is already full.",
};

/**
 * Currency formatting for programme pricing — single source of truth.
 * `price` is stored in minor units (US cents), so anything > 0 is formatted
 * through the shared currency helper; 0 renders as "Free".
 */
export function formatPrice(price: number): string {
  return price > 0 ? formatMinorAmount(price) : "Free";
}

export type ProgrammeCardData = {
  id: number | string;
  slug: string;
  title: string;
  price: number;
  image: string | null;
  imageAlt: string;
  duration: string;
  sessions: string;
  level: string;
  tags: string[];
  category: Exclude<ProgrammeCategory, "all">;
  popular: boolean;
};

function getDuration(title: string): string {
  const match = title.match(/(\d+)[-\s]?week/i);

  return match ? `${match[1]} weeks` : "Flexible";
}

function getSessionCount(programme: Programme): number {
  return (
    programme.phases?.reduce((total, phase) => {
      return (
        total +
        (phase.days?.filter((day) => Boolean(day.workout?.title)).length ?? 0)
      );
    }, 0) ?? 0
  );
}

function getImage(programme: Programme) {
  if (
    !programme.coverImage ||
    typeof programme.coverImage !== "object" ||
    !programme.coverImage.url
  ) {
    return null;
  }

  return {
    url: programme.coverImage.url,
    alt: programme.coverImage.alt || programme.title,
  };
}

export function toProgrammeCardData(programme: Programme): ProgrammeCardData {
  const enrichment = PROGRAMME_ENRICHMENT[programme.slug];

  const sessionCount = getSessionCount(programme);
  const image = getImage(programme);

  return {
    id: programme.id,
    slug: programme.slug,
    title: programme.title,
    price: programme.price,
    image: image?.url ?? null,
    imageAlt: image?.alt ?? programme.title,
    duration: getDuration(programme.title),
    sessions:
      sessionCount > 0
        ? `${sessionCount} ${sessionCount === 1 ? "session" : "sessions"}`
        : "Structured training",
    level: enrichment?.level ?? "All levels",
    tags: enrichment?.tags ?? [],
    category: enrichment?.category ?? "strength",
    popular: enrichment?.popular ?? false,
  };
}

export type ProgrammePhaseSummary = {
  id: string;
  title: string;
  /** Number of training sessions (days carrying a workout) in this phase. */
  sessions: number;
  /** Day labels in order, used for the locked curriculum preview. */
  dayTitles: string[];
};

export type ProgrammeDetailData = ProgrammeCardData & {
  /** Raw Lexical description from the CMS — rendered with `<RichText>`. */
  description: Programme["description"];
  tagline: string | null;
  /** Ordered phase breakdown for the "what's included" section. */
  phases: ProgrammePhaseSummary[];
  totalSessions: number;
};

/**
 * Shapes a CMS `Programme` for the public sales page.
 *
 * Reuses the card mapper so price/duration/level/tags can never disagree
 * between the listing card and the detail page, then adds the sales-only
 * fields (description, phase breakdown).
 */
export function toProgrammeDetailData(
  programme: Programme,
): ProgrammeDetailData {
  const card = toProgrammeCardData(programme);

  const phases: ProgrammePhaseSummary[] = (programme.phases ?? []).map(
    (phase) => {
      const days = (phase.days ?? []).filter((day) =>
        Boolean(day.workout?.title),
      );

      return {
        id: phase.id ?? phase.title,
        title: phase.title,
        sessions: days.length,
        dayTitles: days.map((day) => day.title),
      };
    },
  );

  return {
    ...card,
    description: programme.description ?? null,
    // Presentation-layer enrichment, consistent with the card enrichment above.
    tagline: PROGRAMME_TAGLINES[programme.slug] ?? null,
    phases,
    totalSessions: phases.reduce((total, phase) => total + phase.sessions, 0),
  };
}
