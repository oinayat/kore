import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

import { constructWebhookEvent, createCheckoutSession } from "./client";

/** Structural shape of the Checkout Session params we assert on. */
type CreateSessionArgs = {
  line_items: Array<{ price_data: { unit_amount: number } }>;
};

const { createSessionMock, constructEventMock } = vi.hoisted(() => ({
  createSessionMock:
    vi.fn<(args: CreateSessionArgs) => Promise<Stripe.Checkout.Session>>(),
  constructEventMock:
    vi.fn<(body: string, header: string, secret: string) => Stripe.Event>(),
}));

vi.mock("@/lib/stripe/client", () => ({
  default: {
    checkout: { sessions: { create: createSessionMock } },
    webhooks: { constructEvent: constructEventMock },
  },
}));

const INPUT = {
  customerId: 42,
  programmeId: 7,
  programmeTitle: "12-Week Strength",
  programmeSlug: "12-week-strength",
  price: 4999, // minor units (US cents) — $49.99
  customerEmail: "ada@example.com",
} as const;

function sessionWithUrl(url: string): Stripe.Checkout.Session {
  return { url } as unknown as Stripe.Checkout.Session;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createCheckoutSession", () => {
  it("creates a one-time payment Checkout Session with the expected payload", async () => {
    const redirectUrl = "https://checkout.stripe.com/c/pay/test_123";
    createSessionMock.mockResolvedValue(sessionWithUrl(redirectUrl));

    await expect(createCheckoutSession(INPUT)).resolves.toEqual({
      url: redirectUrl,
    });

    expect(createSessionMock).toHaveBeenCalledWith({
      mode: "payment",
      customer_email: INPUT.customerEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: 4999, // price is already minor units — sent verbatim
            product_data: {
              name: INPUT.programmeTitle,
              tax_code: "txcd_10103100",
            },
          },
        },
      ],
      metadata: { userId: "42", programmeId: "7" },
      success_url:
        "http://localhost:3000/checkout/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "http://localhost:3000/programmes/12-week-strength",
      // Random 8-letter suffix; assert shape, not value.
      integration_identifier: expect.stringMatching(
        /^programme-checkout-[A-Za-z]{8}$/,
      ),
    });
  });

  it("passes the stored minor-unit price through to Stripe unchanged", async () => {
    createSessionMock.mockResolvedValue(
      sessionWithUrl("https://checkout.stripe.com/c/pay/test"),
    );

    await createCheckoutSession({ ...INPUT, price: 19900 }); // $199.00 in cents

    const args = createSessionMock.mock.calls[0][0];
    expect(args.line_items[0].price_data.unit_amount).toBe(19900);
  });

  it("throws when Stripe does not return a redirect URL", async () => {
    createSessionMock.mockResolvedValue(
      {} as unknown as Stripe.Checkout.Session,
    );

    await expect(createCheckoutSession(INPUT)).rejects.toThrow(/redirect URL/i);
  });
});

describe("constructWebhookEvent", () => {
  const originalSecret = process.env.STRIPE_WEBHOOK_SECRET;

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.STRIPE_WEBHOOK_SECRET;
    } else {
      process.env.STRIPE_WEBHOOK_SECRET = originalSecret;
    }
  });

  it("throws when STRIPE_WEBHOOK_SECRET is not configured", () => {
    delete process.env.STRIPE_WEBHOOK_SECRET;
    expect(() => constructWebhookEvent("body", "signature")).toThrow(
      /STRIPE_WEBHOOK_SECRET/,
    );
  });

  it("throws when the stripe-signature header is missing", () => {
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    expect(() => constructWebhookEvent("body", null)).toThrow(
      /Stripe-Signature/,
    );
  });

  it("delegates signature verification to Stripe and returns the event", () => {
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    const event = { id: "evt_test" } as unknown as Stripe.Event;
    constructEventMock.mockReturnValue(event);

    const result = constructWebhookEvent("raw-body", "signature-value");

    expect(constructEventMock).toHaveBeenCalledWith(
      "raw-body",
      "signature-value",
      "whsec_test",
    );
    expect(result).toBe(event);
  });
});
