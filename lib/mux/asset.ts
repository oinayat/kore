import "server-only";

import { getMux } from "@/lib/mux/client";

/**
 * Deletes a Mux asset by asset ID.
 *
 * Safe to call even if the asset no longer exists — Mux returns 404 for
 * unknown assets, which we treat as success (already deleted).
 * Any other error is re-thrown so the caller can handle it.
 */
export async function deleteAsset(assetId: string): Promise<void> {
  try {
    await getMux().video.assets.delete(assetId);
  } catch (err: unknown) {
    if (isMuxNotFound(err)) return;
    throw err;
  }
}

/**
 * Cancels / deletes a Mux Direct Upload by upload ID.
 *
 * Direct Uploads that have already been used to create an asset cannot be
 * deleted via the uploads API — the asset is what matters. We treat any
 * 4xx response as "already gone / not actionable", and re-throw only on
 * unexpected errors.
 */
export async function deleteUpload(uploadId: string): Promise<void> {
  try {
    await getMux().video.uploads.cancel(uploadId);
  } catch (err: unknown) {
    // Mux returns 400 for uploads that are no longer cancellable (e.g. the
    // upload already completed and became an asset), and 404 for unknown ids.
    // Both mean "no action needed on the upload itself".
    if (isMuxNotFound(err) || isMuxBadRequest(err)) return;
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isMuxNotFound(err: unknown): boolean {
  return isHttpError(err, 404);
}

function isMuxBadRequest(err: unknown): boolean {
  return isHttpError(err, 400);
}

function isHttpError(err: unknown, status: number): boolean {
  if (typeof err !== "object" || err === null) return false;
  const e = err as Record<string, unknown>;

  // Mux Node SDK wraps HTTP errors — check both common shapes.
  if (typeof e.status === "number") return e.status === status;
  if (typeof e.statusCode === "number") return e.statusCode === status;

  return false;
}
