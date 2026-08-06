import type Stripe from "stripe";
import { NextResponse } from "next/server";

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
  const signature = request.headers.get("stripe-signature");

  let event: Stripe.Event;
  try {
    event = constructWebhookEvent(body, signature);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  await handleWebhookEvent(event);

  return NextResponse.json({ received: true });
}
