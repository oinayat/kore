// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

// Sentry is opt-in. In local dev / CI (`SENTRY_ENABLED=false`) and when no DSN
// is configured, the SDK is not initialized so no events are sent.
const sentryEnabled = process.env.SENTRY_ENABLED !== "false";
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (sentryEnabled && dsn) {
  Sentry.init({
    dsn,

    environment: process.env.NODE_ENV,

    // Define how likely traces are sampled.
    // Capture 100% in development, 10% in production to control cost.
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

    dataCollection: {
      // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
      // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#dataCollection
      // userInfo: false,
      // httpBodies: [],
    },
  });
}
