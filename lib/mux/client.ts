import "server-only";

import Mux from "@mux/mux-node";

if (!process.env.MUX_TOKEN_ID || !process.env.MUX_TOKEN_SECRET_KEY) {
  throw new Error(
    "MUX_TOKEN_ID and MUX_TOKEN_SECRET must be defined in environment variables",
  );
}

const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID,
  tokenSecret: process.env.MUX_TOKEN_SECRET_KEY,
  webhookSecret: process.env.MUX_WEBHOOK_SECRET,
});

export default mux;
