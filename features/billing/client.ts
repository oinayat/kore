import "server-only";

import { randomBytes } from "node:crypto";

import type Stripe from "stripe";

import stripe from "@/lib/stripe/client";
import { PROGRAMME_CURRENCY } from "@/lib/currency";
import type {
  CheckoutSessionResult,
  CreateCheckoutSessionInput,
} from "./types";

/**
 * Stripe Tax code for digital educational content.
 *
 * This tax code is applied to all one-time purchases of digital gym
 * programmes and online courses sold through Checkout. Update this value
 * if the business begins selling a different type of product or service.
 *
 * @see https://docs.stripe.com/tax/tax-codes
 */
const DIGITAL_EDUCATIONAL_CONTENT_TAX_CODE = "txcd_10103100" as const;

/**
 * Returns a lowercase/uppercase letter run used to tag this integration's
 * Checkout sessions in the Stripe Dashboard.
 */
function letterSuffix(length: number): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const bytes = randomBytes(length);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

/**
 * Creates a Stripe Checkout Session for a one-time programme purchase.
 *
 * The customer is redirected to Stripe's hosted payment page: on completion
 * they return to `/checkout/success`, and on cancellation back to the
 * programme page. The user and programme are carried on the session metadata
 * so the webhook can attribute and record the purchase.
 *
 * Payment methods are intentionally not restricted (`payment_method_types`
 * is omitted) to enable Stripe's dynamic payment methods.
 */
export async function createCheckoutSession(
  input: CreateCheckoutSessionInput,
): Promise<CheckoutSessionResult> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.customerEmail,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: PROGRAMME_CURRENCY,
          // Prices are stored in minor units (US cents) — exactly what
          // Stripe's `unit_amount` expects, so the CMS value is sent verbatim.
          unit_amount: input.price,
          product_data: {
            name: input.programmeTitle,
            tax_code: DIGITAL_EDUCATIONAL_CONTENT_TAX_CODE,
          },
        },
      },
    ],
    metadata: {
      userId: String(input.customerId),
      programmeId: String(input.programmeId),
    },
    success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/programmes/${input.programmeSlug}`,
    // Tags the session for dashboard tracking; the suffix is 8 random letters.
    integration_identifier: `programme-checkout-${letterSuffix(8)}`,
  });

  if (!session.url) {
    throw new Error("Stripe Checkout did not return a redirect URL.");
  }

  return { url: session.url };
}

/**
 * Verifies an incoming Stripe webhook payload and returns the typed event.
 *
 * Throws when the signature header is missing or the signature is invalid.
 */
export function constructWebhookEvent(
  body: string,
  signature: string | null,
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error(
      "STRIPE_WEBHOOK_SECRET is not defined in environment variables",
    );
  }
  if (!signature) {
    throw new Error("Missing Stripe-Signature header");
  }
  return stripe.webhooks.constructEvent(body, signature, webhookSecret);
}
