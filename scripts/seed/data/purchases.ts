/**
 * Seed-only purchase records.
 *
 * Runtime purchases are created exclusively by the Stripe webhook; seeding
 * them directly is the explicitly-flagged demo exception so customer accounts
 * carry entitlements (and staff can view purchase records in the admin)
 * without running real checkouts. There is no customer-facing purchase
 * history UI.
 *
 * `amount` is intentionally omitted here — the seeder takes it from the
 * programme price (already in minor units/US cents) so the two can never
 * drift apart.
 */
export type PurchaseSeed = {
  /** Seed user email (resolved to id at seed time). */
  email: string;
  /** Seed programme key (resolved to id at seed time). */
  programmeKey: string;
  /** Realistic Stripe payment-intent id (`pi_…`) — clearly demo, never live. */
  stripePaymentId: string;
  status: "pending" | "completed" | "refunded" | "failed";
};

export const purchasesData: PurchaseSeed[] = [
  {
    email: "sam@kore.demo",
    programmeKey: "strength-builder",
    stripePaymentId: "pi_3Qk9xH2eZvKYlo2C1Korem01",
    status: "completed",
  },
  {
    email: "riley@kore.demo",
    programmeKey: "fat-loss-kickstart",
    stripePaymentId: "pi_3QkA1m2eZvKYlo2C2Korem02",
    status: "completed",
  },
  {
    email: "morgan@kore.demo",
    programmeKey: "beginner-basics",
    stripePaymentId: "pi_3QkB7t2eZvKYlo2C3Korem03",
    status: "completed",
  },
  {
    email: "casey@kore.demo",
    programmeKey: "powerlifting-prep",
    stripePaymentId: "pi_3QkC8w2eZvKYlo2C4Korem04",
    status: "completed",
  },
  {
    email: "jamie@kore.demo",
    programmeKey: "busy-professional",
    stripePaymentId: "pi_3QkD9z2eZvKYlo2C5Korem05",
    status: "completed",
  },
  {
    email: "taylor@kore.demo",
    programmeKey: "powerlifting-prep",
    stripePaymentId: "pi_3QkE0a2eZvKYlo2C6Korem06",
    status: "refunded",
  },
  {
    email: "riley@kore.demo",
    programmeKey: "mobility-foundations",
    stripePaymentId: "pi_3QkF1b2eZvKYlo2C7Korem07",
    status: "completed",
  },
];
