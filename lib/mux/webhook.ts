import "server-only";

import { getMux } from "@/lib/mux/client";

/**
 * A verified Mux webhook event, narrowed to the fields we consume. The full
 * typed event union is large; we depend only on the shape relevant to the
 * video state machine.
 */
export type MuxWebhookEvent = {
  type: string;
  data: {
    id?: unknown;
    passthrough?: unknown;
    playback_ids?: unknown;
    status?: unknown;
    [key: string]: unknown;
  };
};

/**
 * Verifies that a webhook payload was genuinely sent by Mux and returns the
 * parsed event (Point 11 — the webhook is the source of truth for processing).
 *
 * Throws when the signature is missing or invalid. `body` must be the raw
 * request body string and `headers` the incoming headers (the Mux signature is
 * signed over the raw bytes, so we must never pass a re-serialized body).
 */
export async function verifyWebhookEvent(
  body: string,
  headers: Headers,
): Promise<MuxWebhookEvent> {
  const event = await getMux().webhooks.unwrap(body, headers);
  return event as unknown as MuxWebhookEvent;
}
