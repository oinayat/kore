"use server";

import { redirect } from "next/navigation";
import { getPayload } from "payload";

import config from "@payload-config";
import { getCurrentUser } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/demo/flag";
import { createCheckoutSession } from "./client";

/**
 * Server action that starts checkout for a programme.
 *
 * Requires an authenticated customer. Fetches the programme, creates a Stripe
 * Checkout Session, and redirects the browser to Stripe's hosted payment page.
 *
 * Demo mode: blocked. A checkout session would be a real Stripe session
 * (and the demo Stripe key is read-only anyway) — the visitor is redirected
 * back to the programme page, where the demo banner explains the boundary.
 * The Stripe webhook is equally inert: the demo key cannot create charges.
 */
export async function checkoutAction(programmeId: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: "programmes",
    limit: 1,
    draft: false,
    where: {
      id: { equals: programmeId },
    },
  });

  const programme = docs[0];

  if (!programme) {
    redirect("/programmes");
  }

  if (isDemoMode()) {
    redirect(`/programmes/${programme.slug}`);
  }

  // Free programmes are not purchasable through Stripe.
  if (programme.price <= 0) {
    redirect(`/programmes/${programme.slug}`);
  }

  const { url } = await createCheckoutSession({
    customerId: user.id,
    programmeId: programme.id,
    programmeTitle: programme.title,
    programmeSlug: programme.slug,
    // Minor units (US cents) straight from the CMS — client.ts sends this to
    // Stripe as `unit_amount` without conversion.
    price: programme.price,
    customerEmail: user.email,
  });

  redirect(url);
}
