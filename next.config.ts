import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      new URL(
        "https://pub-342a3c651bc946c795585c46f7161a33.r2.dev/images/showcase/**",
      ),
    ],
  },
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Hero/logo/favicon uploads are sent as base64 data URLs.
      bodySizeLimit: "8mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
