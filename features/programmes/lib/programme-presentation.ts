import type { Programme } from "@/payload-types";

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
