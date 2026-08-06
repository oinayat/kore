import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { constructWebhookEvent } from "@/features/billing/client";
import { handleWebhookEvent } from "@/features/billing/webhook";

export const runtime = "nodejs";

/**
 * Stripe webhook endpoint.
 *
 * Receives signed events from Stripe, verifies the signature, and hands the
 * typed event to the billing feature handler to record purchases. Signature
 * verification is mandatory - purchases are only recorded from these verified
 * server-side events, never from client-side state.
 */
export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature) {
    console.error("Missing stripe-signature header");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    // 3. Pass the raw string body directly
    event = constructWebhookEvent(body, signature);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // 4. Process the event
  await handleWebhookEvent(event);

  return NextResponse.json({ received: true });
}
