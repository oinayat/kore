/**
 * Shared currency helpers — the single source of truth for how Kore stores
 * and formats money.
 *
 * All monetary values in the database (`Programmes.price`,
 * `Purchases.amount`) are stored in **minor units** (US cents) — exactly what
 * Stripe's API expects. Stripe values (`unit_amount`, `amount_total`) are
 * passed through without conversion; convert to a display string only at the
 * presentation edge with `formatMinorAmount`.
 */

/** Default programme currency. Prices are stored and charged in this currency. */
export const PROGRAMME_CURRENCY = "usd" as const;

/**
 * Formats an amount stored in minor units (cents) for display.
 *
 * e.g. `formatMinorAmount(14900)` → "$149.00" and `formatMinorAmount(4999)` →
 * "$49.99" — always rendered with two decimal places.
 */
export function formatMinorAmount(
  amount: number,
  currency: string = PROGRAMME_CURRENCY,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}
