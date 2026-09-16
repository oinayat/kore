/**
 * Seed media configuration — cached Payload `media` document ids, keyed by
 * UI slot name. Each slot's source file, upload filename, and alt text live
 * in `SEED_MEDIA_SLOTS` (scripts/seed/lib/media.ts).
 *
 * Same pattern as videos.ts: `pnpm seed` attaches media BY REFERENCE and
 * uploads a slot's local file only when no valid id is cached here (first
 * run, or the document was deleted in the admin). Repeated seeds reuse the
 * cached ids and never re-upload, so reseeding cannot orphan files in S3.
 * Newly discovered ids are written back into this file automatically.
 *
 * Two ways to provision a slot:
 * 1. Automatic — run `pnpm seed`; slots still `null` are uploaded from
 *    scripts/seed/assets/ and cached here.
 * 2. Manual — upload the file in the Payload admin (Media collection) and
 *    paste the document id below. This is the only option for brandLogo,
 *    which has no local source file.
 */
export type SeedMediaKey =
  | "brandLogo"
  | "homepageHero"
  | "coachPortrait"
  | "exerciseCardImage"
  | "strengthBuilderCover"
  | "fatLossKickstartCover"
  | "mobilityFoundationsCover"
  | "powerliftingPrepCover"
  | "homeWorkoutStarterCover"
  | "beginnerBasicsCover"
  | "postnatalReturnCover"
  | "busyProCover"
  | "mealPrepGuideCover"
  | "macrosGuideCover"
  | "hydrationGuideCover"
  | "preWorkoutGuideCover"
  | "recoveryMealsGuideCover"
  | "mealTimingGuideCover"
  | "balancedPlateGuideCover"
  | "fatLossSnacksGuideCover";

export const seedMediaData: Record<SeedMediaKey, number | null> = {
  brandLogo: null,
  homepageHero: null,
  coachPortrait: null,
  exerciseCardImage: null,
  strengthBuilderCover: null,
  fatLossKickstartCover: null,
  mobilityFoundationsCover: null,
  powerliftingPrepCover: null,
  homeWorkoutStarterCover: null,
  beginnerBasicsCover: null,
  postnatalReturnCover: null,
  busyProCover: null,
  mealPrepGuideCover: null,
  macrosGuideCover: null,
  hydrationGuideCover: null,
  preWorkoutGuideCover: null,
  recoveryMealsGuideCover: null,
  mealTimingGuideCover: null,
  balancedPlateGuideCover: null,
  fatLossSnacksGuideCover: null,
};
