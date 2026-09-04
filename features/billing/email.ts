import "server-only";

import type { Payload } from "payload";

const BRAND_NAME = "Kore";

export type PurchaseConfirmationEmailData = {
  /**
   * Recipient email address. Sending is skipped when empty/unknown so a
   * webhook that cannot resolve a customer never attempts a delivery.
   */
  to: string;
  /** Recipient's display name, if known (used for the greeting). */
  customerName?: string | null;
  /** Title of the purchased programme. */
  programmeTitle: string;
  /** Purchase amount in dollars (already divided from Stripe cents). */
  amount: number;
  /** Base site URL used to build the dashboard link. */
  siteUrl: string;
};

/**
 * Escapes user-controlled strings before interpolating them into the email
 * body, preventing HTML injection via programme titles or customer names.
 */
function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Formats a dollar amount (e.g. 49.99 -> "$49.99"). */
function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

/**
 * Builds the subject, HTML body, and plain-text body for a purchase
 * confirmation email. Pure and side-effect free so it can be unit-tested
 * without touching an email provider.
 */
export function buildPurchaseConfirmationEmail(data: {
  customerName?: string | null;
  programmeTitle: string;
  amount: number;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const greeting = data.customerName
    ? `Hi ${escapeHtml(data.customerName)},`
    : "Hi there,";
  const programmeTitle = escapeHtml(data.programmeTitle);
  const dashboardUrl = `${data.siteUrl.replace(/\/+$/, "")}/dashboard`;
  const formattedAmount = formatAmount(data.amount);

  const subject = `Your ${BRAND_NAME} programme is ready: ${data.programmeTitle}`;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
        Helvetica, Arial, sans-serif;
      color: #18181b;
    "
  >
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 560px; background-color: #ffffff; border-radius: 12px; overflow: hidden;">
            <tr>
              <td style="background-color: #18181b; padding: 28px 32px;">
                <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff; letter-spacing: 0.02em;">
                  ${BRAND_NAME}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px;">
                <p style="margin: 0 0 16px; font-size: 16px; line-height: 1.6;">
                  ${greeting}
                </p>
                <p style="margin: 0 0 24px; font-size: 16px; line-height: 1.6;">
                  Thanks for your purchase! Your access is live and your
                  programme is ready to start.
                </p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e4e4e7; border-radius: 8px; margin-bottom: 28px;">
                  <tr>
                    <td style="padding: 16px 20px; border-bottom: 1px solid #e4e4e7;">
                      <div style="font-size: 12px; color: #71717a; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px;">
                        Programme
                      </div>
                      <div style="font-size: 16px; font-weight: 600;">
                        ${programmeTitle}
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 16px 20px;">
                      <div style="font-size: 12px; color: #71717a; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px;">
                        Amount paid
                      </div>
                      <div style="font-size: 16px; font-weight: 600;">
                        ${formattedAmount}
                      </div>
                    </td>
                  </tr>
                </table>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center">
                      <a
                        href="${escapeHtml(dashboardUrl)}"
                        style="
                          display: inline-block;
                          background-color: #18181b;
                          color: #ffffff;
                          font-size: 16px;
                          font-weight: 600;
                          text-decoration: none;
                          border-radius: 8px;
                          padding: 14px 28px;
                        "
                        >Go to your dashboard</a
                      >
                    </td>
                  </tr>
                </table>
<p style="margin: 24px 0 0; font-size: 14px; line-height: 1.6; color: #52525b;">
                  If you have any questions, reach out any time via the contact
                  form on the site.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding: 20px 32px; border-top: 1px solid #e4e4e7; background-color: #fafafa;">
                <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #71717a;">
                  You are receiving this email because you purchased a programme
                  through ${BRAND_NAME}.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `Your ${BRAND_NAME} programme is ready: ${data.programmeTitle}

${greeting}

Thanks for your purchase! Your access is live and your programme is ready to start.

Programme: ${data.programmeTitle}
Amount paid: ${formattedAmount}

Access it any time from your dashboard:
${dashboardUrl}

If you have any questions, reach out any time via the contact form on the site.

— The ${BRAND_NAME} team`;

  return { subject, html, text };
}

/**
 * Sends the purchase confirmation email through the configured email adapter
 * (Resend). Skips delivery when no recipient address is known.
 */
export async function sendPurchaseConfirmationEmail(
  payload: Payload,
  emailData: PurchaseConfirmationEmailData,
): Promise<void> {
  if (!emailData.to.trim()) {
    return;
  }

  const { subject, html, text } = buildPurchaseConfirmationEmail(emailData);

  await payload.sendEmail({
    to: emailData.to,
    subject,
    html,
    text,
  });
}
