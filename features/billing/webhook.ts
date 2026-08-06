import "server-only";

import { getPayload } from "payload";
import type Stripe from "stripe";

import config from "@payload-config";

/**
 * Dispatches a verified Stripe event to the relevant handler.
 *
 * Only signatures that pass `constructWebhookEvent` reach this function; the
 * webhook route performs signature verification before calling it.
 */
export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed":
      await recordCompletedPurchase(event.data.object);
      break;
    default:
      // Unhandled event types are acknowledged but ignored.
      break;
  }
}

/**
 * Records a completed programme purchase in Payload, idempotently.
 *
 * Stripe retries webhook deliveries, so the operation is guarded against
 * duplicates by the Stripe payment reference. Access control is bypassed via
 * `overrideAccess` because the `purchases` collection has create disabled and
 * only this verified server context may create records.
 */
async function recordCompletedPurchase(
  session: Stripe.Checkout.Session,
): Promise<void> {
  const { userId, programmeId } = session.metadata ?? {};
  if (!userId || !programmeId) {
    return;
  }

  const stripePaymentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.id;

  const payload = await getPayload({ config });

  const existing = await payload.find({
    collection: "purchases",
    limit: 1,
    overrideAccess: true,
    where: {
      stripePaymentId: { equals: stripePaymentId },
    },
  });

  if (existing.docs.length > 0) {
    return;
  }

  await payload.create({
    collection: "purchases",
    overrideAccess: true,
    data: {
      user: Number(userId),
      programme: Number(programmeId),
      stripePaymentId,
      amount: session.amount_total ? session.amount_total / 100 : 0,
      status: "completed",
    },
  });
}
