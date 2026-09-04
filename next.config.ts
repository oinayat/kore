import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

// config options here

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "127.0.0.1:3000"],
      bodySizeLimit: "2mb",
    },
  },
};

export default withPayload(nextConfig);
