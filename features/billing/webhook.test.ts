import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

import { getPayload } from "payload";

import { handleWebhookEvent } from "./webhook";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@payload-config", () => ({ default: {} }));

const mockedGetPayload = vi.mocked(getPayload);

function completedSession(
  metadata?: Record<string, string>,
): Stripe.Checkout.Session {
  return {
    id: "cs_test",
    metadata,
    payment_intent: "pi_test",
    amount_total: 4999,
  } as unknown as Stripe.Checkout.Session;
}

function completedEvent(session: Stripe.Checkout.Session): Stripe.Event {
  return {
    type: "checkout.session.completed",
    data: { object: session },
  } as unknown as Stripe.Event;
}

/** Configures the mocked Payload client and returns its find/create mocks. */
function mockPayload(existingPurchases: unknown[] = []) {
  const find = vi.fn().mockResolvedValue({ docs: existingPurchases });
  const create = vi.fn().mockResolvedValue({});
  mockedGetPayload.mockResolvedValue({ find, create } as never);
  return { find, create };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("handleWebhookEvent / checkout.session.completed", () => {
  it("records a completed purchase with the amount stored in whole dollars", async () => {
    const { create } = mockPayload();
    const session = completedSession({ userId: "42", programmeId: "7" });

    await handleWebhookEvent(completedEvent(session));

    expect(create).toHaveBeenCalledWith({
      collection: "purchases",
      overrideAccess: true,
      data: {
        user: 42,
        programme: 7,
        stripePaymentId: "pi_test",
        amount: 49.99, // 4999 cents -> 49.99 dollars
        status: "completed",
      },
    });
  });

  it("skips creating a purchase when the payment was already recorded", async () => {
    const { create } = mockPayload([{ id: 1 }]);
    const session = completedSession({ userId: "42", programmeId: "7" });

    await handleWebhookEvent(completedEvent(session));

    expect(create).not.toHaveBeenCalled();
  });

  it("ignores events whose session lacks user/programme metadata", async () => {
    const { create } = mockPayload();
    await handleWebhookEvent(completedEvent(completedSession()));

    expect(create).not.toHaveBeenCalled();
  });

  it("acknowledges but ignores unhandled event types", async () => {
    const { create } = mockPayload();
    await handleWebhookEvent({
      type: "charge.succeeded",
    } as unknown as Stripe.Event);

    expect(create).not.toHaveBeenCalled();
  });
});
