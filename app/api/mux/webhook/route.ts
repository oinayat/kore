import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getPayload } from "payload";

import config from "@payload-config";
import { verifyWebhookEvent } from "@/lib/mux/webhook";
import { handleWebhookEvent } from "@/features/video/lib/webhook";

export const runtime = "nodejs";

/**
 * POST /api/mux/webhook
 *
 * The webhook is the source of truth for video processing (Point 11): Mux
 * notifies us when an asset is created, errored, or ready. The signature is
 * verified against the raw body, then the event is applied to the correct
 * day's workout. Duplicate / out-of-order deliveries are made safe by the
 * idempotent state machine (Point 15).
 */
export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();

  let event;
  try {
    event = await verifyWebhookEvent(body, headersList);
  } catch (error) {
    console.error("[mux-webhook] Signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const payload = await getPayload({ config });

  try {
    await handleWebhookEvent(event, payload);
  } catch (error) {
    console.error("[mux-webhook] Failed to process event:", error);
    return NextResponse.json(
      { error: "Failed to process event" },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
