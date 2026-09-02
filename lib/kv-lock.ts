import "server-only";

import type { Payload } from "payload";

const LOCK_TTL_MS = 30_000;
const ACQUIRE_RETRY_MS = 150;
const ACQUIRE_TIMEOUT_MS = 15_000;

/**
 * A best-effort mutex built on the `payload-kv` collection, used to
 * serialize read-modify-write operations against a single Programme
 * document. Multiple days in the same programme can have video uploads in
 * flight concurrently, and each webhook/upload/replace call does a full
 * findByID + update on the whole document — without this, concurrent calls
 * can race and lose one another's writes.
 *
 * Requires a unique constraint on `payload-kv.key` (verify this holds for
 * your setup — Payload's built-in kv collection typically has one). If it
 * doesn't, replace this with a Postgres `pg_advisory_lock` instead.
 *
 * Locks are TTL-based (not held indefinitely) so a crashed process can never
 * deadlock a programme forever.
 */
export async function withLock<T>(
  payload: Payload,
  key: string,
  fn: () => Promise<T>,
): Promise<T> {
  const lockKey = `lock:${key}`;
  const start = Date.now();

  while (!(await tryAcquire(payload, lockKey))) {
    if (Date.now() - start > ACQUIRE_TIMEOUT_MS) {
      throw new Error(`Timed out waiting for lock: ${key}`);
    }
    await sleep(ACQUIRE_RETRY_MS);
  }

  try {
    return await fn();
  } finally {
    await payload
      .delete({ collection: "payload-kv", where: { key: { equals: lockKey } } })
      .catch((err) => {
        console.error("[kv-lock] failed to release lock:", lockKey, err);
      });
  }
}

async function tryAcquire(payload: Payload, lockKey: string): Promise<boolean> {
  const existing = await payload.find({
    collection: "payload-kv",
    where: { key: { equals: lockKey } },
    limit: 1,
  });

  const doc = existing.docs[0];

  if (doc) {
    const acquiredAt =
      typeof (doc.data as Record<string, unknown> | null)?.acquiredAt ===
      "number"
        ? (doc.data as { acquiredAt: number }).acquiredAt
        : 0;

    if (Date.now() - acquiredAt < LOCK_TTL_MS) {
      return false; // still held by someone else
    }

    // Stale lock (holder crashed without releasing) — reap it.
    await payload
      .delete({ collection: "payload-kv", id: doc.id })
      .catch(() => {});
  }

  try {
    await payload.create({
      collection: "payload-kv",
      data: { key: lockKey, data: { acquiredAt: Date.now() } },
    });
    return true;
  } catch {
    // Unique constraint violation — another request won the race.
    return false;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
