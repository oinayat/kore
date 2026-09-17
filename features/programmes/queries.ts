import config from "@payload-config";
import { getPayload } from "payload";

import {
  getPurchasedProgrammes,
  isOpenProgramme,
} from "@/features/billing/access";
import type { Programme } from "@/payload-types";

/**
 * Published programme reads for public + member surfaces.
 *
 * Lives at the feature root (not `lib/`) per the flat feature pattern, and is
 * the single place public routes resolve programme content so the listing,
 * detail page and homepage block can never drift apart.
 *
 * `draft: false` keeps unpublished programmes off public surfaces — the
 * `programmes` collection itself allows public reads.
 */

async function getPayloadClient() {
  return getPayload({ config });
}

/** Every published programme, alphabetically by title. */
export async function getPublishedProgrammes(
  limit?: number,
): Promise<Programme[]> {
  const payload = await getPayloadClient();

  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    sort: "title",
    depth: 1,
    limit: limit ?? 100,
  });

  return docs;
}

/** A single published programme by slug, with phases → days → workouts populated. */
export async function getPublishedProgrammeBySlug(
  slug: string,
): Promise<Programme | null> {
  const payload = await getPayloadClient();

  const { docs } = await payload.find({
    collection: "programmes",
    draft: false,
    limit: 1,
    depth: 3,
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  return docs[0] ?? null;
}

/** Published programmes that are open to every member (price 0 — free). */
export async function getOpenProgrammes(): Promise<Programme[]> {
  return (await getPublishedProgrammes()).filter(isOpenProgramme);
}

/**
 * Programmes the authenticated user can open: completed purchases plus open
 * (free) published programmes, deduplicated by id. Purchases come first
 * (newest first by purchase date); open programmes follow alphabetically.
 */
export async function getAccessibleProgrammes(
  userId: number,
): Promise<Programme[]> {
  const [purchased, open] = await Promise.all([
    getPurchasedProgrammes(userId),
    getOpenProgrammes(),
  ]);

  const seen = new Set<number>();
  return [...purchased, ...open].filter((programme) => {
    if (seen.has(programme.id)) {
      return false;
    }
    seen.add(programme.id);
    return true;
  });
}
