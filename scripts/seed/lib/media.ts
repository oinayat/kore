import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Payload } from "payload";
import sharp from "sharp";

import { seedMediaData, type SeedMediaKey } from "../data/media";

/**
 * Seed media provisioning — same pattern as the Mux seed videos:
 *
 * Each media slot has a purpose-derived name (see `SeedMediaKey`) and a
 * cached `media` document id in scripts/seed/data/media.ts. `pnpm seed`
 * attaches media BY REFERENCE and uploads a slot's local file only when no
 * valid id is cached (first run, or the document was deleted in the admin).
 * Repeated seeds never re-upload, so reseeding cannot orphan files in S3.
 *
 * There are deliberately NO generated placeholder images: every slot is
 * backed by a real file in scripts/seed/assets/, or provisioned manually
 * via the Payload admin (brandLogo, which has no local source file).
 */

/**
 * Uploads one local image file to the Payload `media` collection. sharp is
 * used only to detect the source format so the correct mimetype is stored —
 * no pixel data is generated or modified.
 */
async function createMediaImage(
  payload: Payload,
  options: { filename: string; alt: string; sourcePath: string },
) {
  const { filename, alt, sourcePath } = options;

  const buffer = await readFile(sourcePath);
  const metadata = await sharp(buffer).metadata();

  return payload.create({
    collection: "media",
    data: { alt },
    file: {
      data: buffer,
      mimetype:
        metadata.format === "jpeg"
          ? "image/jpeg"
          : metadata.format === "webp"
            ? "image/webp"
            : "image/png",
      name: filename,
      size: buffer.length,
    },
  });
}

type SeedMediaSlotSpec = {
  /**
   * Asset filename (inside scripts/seed/assets/) backing this slot. Omitted
   * for slots that must be provisioned manually via the Payload admin.
   */
  sourceFile: string | undefined;
  /** Filename stored on the uploaded media document. */
  filename: string;
  /** Alt text stored on the media document. */
  alt: string;
};

/** Upload metadata for every seed media slot, keyed by UI slot name. */
export const SEED_MEDIA_SLOTS: Record<SeedMediaKey, SeedMediaSlotSpec> = {
  brandLogo: {
    sourceFile: undefined,
    filename: "logo.png",
    alt: "Kore logo",
  },
  homepageHero: {
    sourceFile: "athlete-back-squat.jpg",
    filename: "hero.jpg",
    alt: "Kore hero image — athletic training under dynamic gym lighting",
  },
  coachPortrait: {
    sourceFile: "coach.jpg",
    filename: "coach.jpg",
    alt: "Coach portrait in the gym",
  },
  exerciseCardImage: {
    sourceFile: "training-community.jpg",
    filename: "training-community.jpg",
    alt: "Training community exercising together in the gym",
  },
  strengthBuilderCover: {
    sourceFile: "strength.jpg",
    filename: "12-week-strength-builder.jpg",
    alt: "12-Week Strength Builder programme cover",
  },
  fatLossKickstartCover: {
    sourceFile: "fatloss.jpg",
    filename: "8-week-fat-loss-kickstart.jpg",
    alt: "8-Week Fat Loss Kickstart programme cover",
  },
  mobilityFoundationsCover: {
    sourceFile: "mobility.jpg",
    filename: "mobility-recovery-foundations.jpg",
    alt: "Mobility & Recovery Foundations programme cover",
  },
  powerliftingPrepCover: {
    sourceFile: "powerlifting.jpg",
    filename: "advanced-powerlifting-prep.jpg",
    alt: "Advanced Powerlifting Prep programme cover",
  },
  homeWorkoutStarterCover: {
    sourceFile: "home-workout.jpg",
    filename: "4-week-home-workout-starter.jpg",
    alt: "4-Week Home Workout Starter programme cover",
  },
  beginnerBasicsCover: {
    sourceFile: "beginner.jpg",
    filename: "beginner-full-body-basics.jpg",
    alt: "Beginner Full Body Basics programme cover",
  },
  postnatalReturnCover: {
    sourceFile: "postnatal.jpg",
    filename: "postnatal-return-to-fitness.jpg",
    alt: "Postnatal Return to Fitness programme cover",
  },
  busyProCover: {
    sourceFile: "busy-professional-workout.jpg",
    filename: "busy-professional-20-minute-workouts.jpg",
    alt: "Busy Professional 20-Minute Workouts programme cover",
  },
  mealPrepGuideCover: {
    sourceFile: "nutrition-meal-prep.jpg",
    filename: "high-protein-meal-prep.jpg",
    alt: "High-Protein Meal Prep Made Simple guide cover",
  },
  macrosGuideCover: {
    sourceFile: "nutrition.jpg",
    filename: "understanding-macros.jpg",
    alt: "Understanding Macros: A Beginner's Guide guide cover",
  },
  hydrationGuideCover: {
    sourceFile: "nutrition (2).jpg",
    filename: "hydration-for-performance.jpg",
    alt: "Hydration for Performance guide cover",
  },
  preWorkoutGuideCover: {
    sourceFile: "nutrition (3).jpg",
    filename: "pre-workout-nutrition-basics.jpg",
    alt: "Pre-Workout Nutrition Basics guide cover",
  },
  recoveryMealsGuideCover: {
    sourceFile: "nutrition (4).jpg",
    filename: "post-workout-recovery-meals.jpg",
    alt: "Post-Workout Recovery Meals guide cover",
  },
  mealTimingGuideCover: {
    sourceFile: "nutrition-meal-prep.jpg",
    filename: "meal-timing-for-busy-schedules.jpg",
    alt: "Meal Timing for Busy Schedules guide cover",
  },
  balancedPlateGuideCover: {
    sourceFile: "nutrition.jpg",
    filename: "building-a-balanced-plate.jpg",
    alt: "Building a Balanced Plate guide cover",
  },
  fatLossSnacksGuideCover: {
    sourceFile: "nutrition (2).jpg",
    filename: "snack-ideas-for-fat-loss.jpg",
    alt: "Snack Ideas for Fat Loss guide cover",
  },
};

/**
 * Resolves every seed media slot to a `media` document id, in order of
 * preference:
 * 1. the id already cached in scripts/seed/data/media.ts (verified against
 *    the DB; a deleted document is cleared and re-provisioned);
 * 2. a fresh upload of the slot's local file — only when no valid id is
 *    cached. brandLogo has no local file and is always manual.
 *
 * Any id discovered here is written back into scripts/seed/data/media.ts.
 */
export async function ensureSeedMedia(
  payload: Payload,
): Promise<Record<SeedMediaKey, number | null>> {
  const data: Record<SeedMediaKey, number | null> = { ...seedMediaData };
  let changed = false;

  for (const key of Object.keys(SEED_MEDIA_SLOTS) as SeedMediaKey[]) {
    const spec = SEED_MEDIA_SLOTS[key];
    const cachedId = data[key];
    if (cachedId !== null) {
      try {
        await payload.findByID({ collection: "media", id: cachedId, depth: 0 });
        console.log(`[media] ${key} — using cached media id ${cachedId}`);
        continue;
      } catch {
        console.log(
          `[media] ${key} — cached media id ${cachedId} no longer exists, re-provisioning`,
        );
        data[key] = null;
        changed = true;
      }
    }

    if (!spec.sourceFile) {
      console.warn(
        `[media] ${key} — no local source file. Upload the image in the ` +
          "Payload admin and paste its media id into scripts/seed/data/media.ts.",
      );
      continue;
    }

    const doc = await createMediaImage(payload, {
      filename: spec.filename,
      alt: spec.alt,
      sourcePath: path.resolve("scripts/seed/assets", spec.sourceFile),
    });
    data[key] = doc.id;
    changed = true;
    console.log(
      `[media] ${key} — uploaded ${spec.sourceFile} (media id ${doc.id})`,
    );
  }

  if (changed) {
    await writeSeedMediaFile(data);
  }

  return data;
}

// ---------------------------------------------------------------------------
// media.ts cache (script-generated)
// ---------------------------------------------------------------------------

function renderSeedMediaFile(
  data: Record<SeedMediaKey, number | null>,
): string {
  const keys = Object.keys(SEED_MEDIA_SLOTS) as SeedMediaKey[];
  const union = keys.map((key) => `  | "${key}"`).join("\n");
  const entries = keys.map((key) => `  ${key}: ${data[key]},`).join("\n");

  return `/**
 * Seed media configuration — cached Payload \`media\` document ids, keyed by
 * UI slot name. Each slot's source file, upload filename, and alt text live
 * in \`SEED_MEDIA_SLOTS\` (scripts/seed/lib/media.ts).
 *
 * Same pattern as videos.ts: \`pnpm seed\` attaches media BY REFERENCE and
 * uploads a slot's local file only when no valid id is cached here (first
 * run, or the document was deleted in the admin). Repeated seeds reuse the
 * cached ids and never re-upload, so reseeding cannot orphan files in S3.
 * Newly discovered ids are written back into this file automatically.
 *
 * Two ways to provision a slot:
 * 1. Automatic — run \`pnpm seed\`; slots still \`null\` are uploaded from
 *    scripts/seed/assets/ and cached here.
 * 2. Manual — upload the file in the Payload admin (Media collection) and
 *    paste the document id below. This is the only option for brandLogo,
 *    which has no local source file.
 */
export type SeedMediaKey =
${union};

export const seedMediaData: Record<SeedMediaKey, number | null> = {
${entries}
};
`;
}

async function writeSeedMediaFile(
  data: Record<SeedMediaKey, number | null>,
): Promise<void> {
  await writeFile(
    path.resolve("scripts/seed/data/media.ts"),
    renderSeedMediaFile(data),
    "utf8",
  );
  console.log("[media] cached current ids in scripts/seed/data/media.ts");
}
