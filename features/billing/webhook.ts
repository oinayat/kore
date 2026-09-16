import "server-only";

import { getPayload } from "payload";
import type Stripe from "stripe";

import config from "@payload-config";
import { sendPurchaseConfirmationEmail } from "./email";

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
    // Idempotent: this payment was already recorded on a prior delivery, so
    // we skip creating the purchase AND skip sending the confirmation email
    // again to avoid duplicating either the record or the message.
    return;
  }

  await payload.create({
    collection: "purchases",
    overrideAccess: true,
    data: {
      user: Number(userId),
      programme: Number(programmeId),
      stripePaymentId,
      // `amount_total` is already in minor units (US cents) — the same unit
      // programme prices are stored in, so it is recorded verbatim.
      amount: session.amount_total ?? 0,
      status: "completed",
    },
  });

  // Resolve the recipient and programme details to send the confirmation
  // email. Lookups and delivery are best-effort: the purchase record is the
  // source of truth, so a transient lookup or email failure must not break
  // the webhook acknowledgement (Stripe would otherwise retry and re-fire).
  const [user, programme] = await Promise.all([
    payload
      .findByID({
        collection: "users",
        id: Number(userId),
        overrideAccess: true,
        depth: 0,
      })
      .catch(() => null),
    payload
      .findByID({
        collection: "programmes",
        id: Number(programmeId),
        overrideAccess: true,
        depth: 0,
      })
      .catch(() => null),
  ]);

  // Prefer the resolved customer email; fall back to the Checkout session's.
  const to =
    typeof user?.email === "string" && user.email
      ? user.email
      : session.customer_email;

  if (!to) {
    return;
  }

  try {
    await sendPurchaseConfirmationEmail(payload, {
      to,
      customerName: typeof user?.name === "string" ? user.name : null,
      programmeTitle: programme?.title ?? "your programme",
      // Minor units (US cents) — the email formatter converts for display.
      amount: session.amount_total ?? 0,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    });
  } catch (error) {
    console.error(
      "[billing-webhook] failed to send purchase confirmation email:",
      stripePaymentId,
      error,
    );
  }
}
