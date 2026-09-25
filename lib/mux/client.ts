import "server-only";

import Mux from "@mux/mux-node";

let client: Mux | undefined;

/**
 * Returns the shared Mux client, creating it on first call.
 *
 * Construction is lazy so importing this module never throws: `next build`
 * loads route modules to collect metadata, and env vars are only guaranteed
 * at request time. The credential check therefore runs on first use, not at
 * import time.
 */
export function getMux(): Mux {
  if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET) {
    throw new Error(
      "MUX_TOKEN_ID and MUX_TOKEN_SECRET must be defined in environment variables",
    );
  }

  client ??= new Mux({
    tokenId: process.env.MUX_TOKEN_ID,
    tokenSecret: process.env.MUX_TOKEN_SECRET,
    webhookSecret: process.env.MUX_WEBHOOK_SECRET,
  });

  return client;
}
