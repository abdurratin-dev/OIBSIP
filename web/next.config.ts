import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images : {
    remotePatterns : [
      {
        protocol: 'https',
        hostname: '***',
      }
    ]
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    root: __dirname + "/..",
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
