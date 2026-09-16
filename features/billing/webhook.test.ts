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

/** Adds a customer email override to the base completed session. */
function sessionWithEmail(
  email: string,
  metadata?: Record<string, string>,
): Stripe.Checkout.Session {
  return {
    ...completedSession(metadata),
    customer_email: email,
  } as unknown as Stripe.Checkout.Session;
}

function completedEvent(session: Stripe.Checkout.Session): Stripe.Event {
  return {
    type: "checkout.session.completed",
    data: { object: session },
  } as unknown as Stripe.Event;
}

/**
 * Configures the mocked Payload client and returns its method mocks.
 *
 * `findByID` is invoked for both the `users` and `programmes` collections
 * (used to resolve a customer email/name and programme title for the
 * confirmation email). Defaults return empty objects so lookups are never
 * "found" unless a test opts in.
 */
function mockPayload(
  existingPurchases: unknown[] = [],
  opts: {
    user?: Record<string, unknown>;
    programme?: Record<string, unknown>;
    sendEmailError?: unknown;
  } = {},
) {
  const find = vi.fn().mockResolvedValue({ docs: existingPurchases });
  const create = vi.fn().mockResolvedValue({});
  const findByID = vi.fn().mockImplementation(({ collection }) => {
    if (collection === "users") return Promise.resolve(opts.user ?? {});
    if (collection === "programmes")
      return Promise.resolve(opts.programme ?? {});
    return Promise.resolve({});
  });
  const sendEmail =
    opts.sendEmailError !== undefined
      ? vi.fn().mockRejectedValue(opts.sendEmailError)
      : vi.fn().mockResolvedValue({});

  mockedGetPayload.mockResolvedValue({
    find,
    create,
    findByID,
    sendEmail,
  } as never);

  return { find, create, findByID, sendEmail };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("handleWebhookEvent / checkout.session.completed", () => {
  it("records a completed purchase and sends a confirmation email", async () => {
    const { create, findByID, sendEmail } = mockPayload([], {
      user: { id: 42, email: "customer@example.com", name: "Alex" },
      programme: { id: 7, title: "12-Week Strength Builder" },
    });
    const session = completedSession({ userId: "42", programmeId: "7" });

    await handleWebhookEvent(completedEvent(session));

    expect(create).toHaveBeenCalledWith({
      collection: "purchases",
      overrideAccess: true,
      data: {
        user: 42,
        programme: 7,
        stripePaymentId: "pi_test",
        amount: 4999, // Stripe's amount_total (minor units) stored verbatim
        status: "completed",
      },
    });

    // Resolves the customer and programme before sending the email.
    expect(findByID).toHaveBeenCalledWith({
      collection: "users",
      id: 42,
      overrideAccess: true,
      depth: 0,
    });
    expect(findByID).toHaveBeenCalledWith({
      collection: "programmes",
      id: 7,
      overrideAccess: true,
      depth: 0,
    });

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const message = sendEmail.mock.calls[0][0];
    expect(message.to).toBe("customer@example.com");
    expect(message.subject).toContain("12-Week Strength Builder");
    expect(message.html).toContain("Alex");
    expect(message.html).toContain("12-Week Strength Builder");
    expect(message.html).toContain("$49.99");
    expect(message.html).toContain("/dashboard");
  });

  it("does not resend the email when the payment was already recorded", async () => {
    const { create, sendEmail } = mockPayload([{ id: 1 }]);
    const session = completedSession({ userId: "42", programmeId: "7" });

    await handleWebhookEvent(completedEvent(session));

    expect(create).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("falls back to the checkout customer email when the user record has none", async () => {
    const { sendEmail } = mockPayload([], {
      user: {},
      programme: { id: 7, title: "Strength" },
    });

    await handleWebhookEvent(
      completedEvent(
        sessionWithEmail("guest@example.com", {
          userId: "42",
          programmeId: "7",
        }),
      ),
    );

    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail.mock.calls[0][0].to).toBe("guest@example.com");
  });

  it("does not send an email when no recipient address can be resolved", async () => {
    const { sendEmail } = mockPayload([], { user: {}, programme: {} });
    const session = completedSession({ userId: "42", programmeId: "7" });

    await handleWebhookEvent(completedEvent(session));

    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("keeps the webhook acknowledgement intact when email delivery fails", async () => {
    const { create, sendEmail } = mockPayload([], {
      user: { id: 42, email: "customer@example.com" },
      programme: { id: 7, title: "Strength" },
      sendEmailError: new Error("resend down"),
    });
    const session = completedSession({ userId: "42", programmeId: "7" });

    // A rejected email must not reject the webhook handler.
    await expect(
      handleWebhookEvent(completedEvent(session)),
    ).resolves.toBeUndefined();
    expect(create).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("keeps the webhook acknowledgement intact when lookups fail", async () => {
    const { sendEmail } = mockPayload([], { user: {}, programme: {} });
    // Override findByID so both lookups reject; the email still delivers via
    // the checkout session's fallback email.
    const findByID = vi.fn().mockRejectedValue(new Error("db down"));
    mockedGetPayload.mockResolvedValue({
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: vi.fn().mockResolvedValue({}),
      findByID,
      sendEmail,
    } as never);

    await expect(
      handleWebhookEvent(
        completedEvent(
          sessionWithEmail("guest@example.com", {
            userId: "42",
            programmeId: "7",
          }),
        ),
      ),
    ).resolves.toBeUndefined();

    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail.mock.calls[0][0].to).toBe("guest@example.com");
  });

  it("ignores events whose session lacks user/programme metadata", async () => {
    const { create, sendEmail } = mockPayload();
    await handleWebhookEvent(completedEvent(completedSession()));

    expect(create).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("acknowledges but ignores unhandled event types", async () => {
    const { create, sendEmail } = mockPayload();
    await handleWebhookEvent({
      type: "charge.succeeded",
    } as unknown as Stripe.Event);

    expect(create).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
