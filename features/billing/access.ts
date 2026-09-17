import "server-only";

import { getPayload } from "payload";

import config from "@payload-config";
import type { Programme } from "@/payload-types";

function isProgramme(
  value: number | Programme | null | undefined,
): value is Programme {
  return typeof value === "object" && value !== null;
}

/**
 * Returns the programmes the user has a completed purchase for.
 *
 * This is the server-side source of truth for member access: a completed
 * `Purchases` record grants access to its programme. The caller must pass the
 * authenticated user id (from `getCurrentUser`); the query is scoped to that
 * id. `overrideAccess` is set explicitly because the `purchases` read access
 * is intentionally restricted to staff in the CMS.
 */
export async function getPurchasedProgrammes(
  userId: number,
): Promise<Programme[]> {
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "purchases",
    overrideAccess: true,
    depth: 1,
    sort: "-createdAt",
    where: {
      and: [{ user: { equals: userId } }, { status: { equals: "completed" } }],
    },
  });

  return docs
    .map((purchase) => purchase.programme)
    .filter((programme): programme is Programme => isProgramme(programme));
}

/**
 * Whether the authenticated user has a completed purchase for the programme.
 */
export async function hasProgrammeAccess(
  userId: number,
  programmeId: number,
): Promise<boolean> {
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "purchases",
    overrideAccess: true,
    limit: 1,
    where: {
      and: [
        { user: { equals: userId } },
        { programme: { equals: programmeId } },
        { status: { equals: "completed" } },
      ],
    },
  });

  return docs.length > 0;
}

/**
 * The programme fields the entitlement rule needs — nothing more. Callers that
 * already hold the programme document (dashboard pages, the workout action,
 * playback) pass it directly, so the free case never costs a purchase query.
 */
type ProgrammeAccessShape = Pick<Programme, "id" | "price">;

/**
 * An open programme (price 0) is available to every authenticated member.
 * Free programmes never reach Stripe (`checkoutAction` redirects them back to
 * the sales page), so no purchase record can exist for them — access cannot
 * come from `purchases`.
 */
export function isOpenProgramme(programme: ProgrammeAccessShape): boolean {
  return programme.price <= 0;
}

/**
 * Whether the authenticated user may access the programme: open programmes are
 * available to any authenticated member; paid programmes require a completed
 * purchase. Authentication itself is enforced by the caller (pages redirect
 * anonymous users to /login; playback rejects unauthenticated requests).
 */
export async function hasProgrammeEntitlement(
  userId: number,
  programme: ProgrammeAccessShape,
): Promise<boolean> {
  if (isOpenProgramme(programme)) {
    return true;
  }

  return hasProgrammeAccess(userId, programme.id);
}
