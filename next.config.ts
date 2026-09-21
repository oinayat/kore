// next.config.ts
import { withSentryConfig } from "@sentry/nextjs/config"; // ← fixed import path
import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "127.0.0.1:3000"],
      bodySizeLimit: "2mb",
    },
  },
};

const sentryEnabled = process.env.SENTRY_ENABLED !== "false";

const baseConfig = withPayload(nextConfig);

export default sentryEnabled
  ? withSentryConfig(baseConfig, {
      org: "hobby-wz0",
      project: "javascript-nextjs",
      silent: !process.env.CI,
      widenClientFileUpload: true,
      // ❌ REMOVED: webpack block entirely
      //   - automaticVercelMonitors → no-op with Turbopack (handled via OTel now)
      //   - treeshake.removeDebugLogging → no-op with Turbopack
      //   These were the exact keys that made Next.js think "webpack is configured"
      //   and disabled turbopackServerFastRefresh.
    })
  : baseConfig;
