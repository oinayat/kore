/**
 * Shared types for the billing (payments) feature.
 */

/** Mirrors the `Purchases` collection `status` field options. */
export type PurchaseStatus = "pending" | "completed" | "refunded" | "failed";

export type CreateCheckoutSessionInput = {
  /** Payload customer (user) ID that owns the purchase. */
  customerId: number;
  /** Payload programme ID being purchased. */
  programmeId: number;
  programmeTitle: string;
  programmeSlug: string;
  /**
   * Price in minor units (US cents) — the unit the CMS stores and Stripe
   * charges in, so it is passed to Checkout as `unit_amount` verbatim.
   */
  price: number;
  customerEmail: string;
};

export type CheckoutSessionResult = {
  /** Stripe-hosted Checkout URL to redirect the customer to. */
  url: string;
};
