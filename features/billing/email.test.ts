import { describe, expect, it, vi } from "vitest";

import {
  buildPurchaseConfirmationEmail,
  sendPurchaseConfirmationEmail,
} from "./email";

describe("buildPurchaseConfirmationEmail", () => {
  const data = {
    customerName: "Alex",
    programmeTitle: "12-Week Strength Builder",
    amount: 4999, // minor units (US cents) — $49.99
    siteUrl: "https://example.com",
  };

  it("renders the programme title, amount, and dashboard link", () => {
    const email = buildPurchaseConfirmationEmail(data);

    expect(email.subject).toContain("12-Week Strength Builder");
    expect(email.html).toContain("12-Week Strength Builder");
    expect(email.html).toContain("$49.99");
    expect(email.html).toContain("https://example.com/dashboard");
    expect(email.text).toContain("12-Week Strength Builder");
    expect(email.text).toContain("$49.99");
    expect(email.text).toContain("https://example.com/dashboard");
  });

  it("always renders minor-unit amounts with two decimal places", () => {
    const email = buildPurchaseConfirmationEmail({ ...data, amount: 14900 });

    expect(email.html).toContain("$149.00");
    expect(email.text).toContain("$149.00");
  });

  it("personalises the greeting with the customer name when present", () => {
    const email = buildPurchaseConfirmationEmail(data);

    expect(email.html).toContain("Hi Alex,");
    expect(email.text).toContain("Hi Alex,");
  });

  it("falls back to a neutral greeting without a customer name", () => {
    const email = buildPurchaseConfirmationEmail({
      ...data,
      customerName: null,
    });

    expect(email.html).toContain("Hi there,");
    expect(email.text).toContain("Hi there,");
  });

  it("strips a trailing slash from the site URL when building the link", () => {
    const email = buildPurchaseConfirmationEmail({
      ...data,
      siteUrl: "https://example.com/",
    });

    expect(email.html).toContain("https://example.com/dashboard");
  });

  it("escapes user-controlled content to prevent HTML injection", () => {
    const email = buildPurchaseConfirmationEmail({
      ...data,
      customerName: "<script>alert('x')</script>",
      programmeTitle: '<b>Programme</b> & "More"',
    });

    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain(
      "&lt;b&gt;Programme&lt;/b&gt; &amp; &quot;More&quot;",
    );
  });
});

describe("sendPurchaseConfirmationEmail", () => {
  it("sends the built message through the configured adapter", async () => {
    const sendEmail = vi.fn().mockResolvedValue({});
    const payload = { sendEmail } as never;

    await sendPurchaseConfirmationEmail(payload, {
      to: "alex@example.com",
      customerName: "Alex",
      programmeTitle: "Strength",
      amount: 4999,
      siteUrl: "https://example.com",
    });

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const message = sendEmail.mock.calls[0][0];
    expect(message.to).toBe("alex@example.com");
    expect(message.subject).toContain("Strength");
    expect(message.html).toContain("Strength");
    expect(message.text).toContain("Strength");
  });

  it("skips delivery when no recipient address is provided", async () => {
    const sendEmail = vi.fn();
    const payload = { sendEmail } as never;

    await sendPurchaseConfirmationEmail(payload, {
      to: "",
      programmeTitle: "Strength",
      amount: 4999,
      siteUrl: "https://example.com",
    });

    expect(sendEmail).not.toHaveBeenCalled();
  });
});
