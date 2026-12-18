import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: path.resolve(process.cwd()) },
  async redirects() {
    return [
      {
        source: "/products/heltron-200ah-heavy-tubular",
        destination: "/products/heltron-200ah-tall-tubular",
        permanent: true,
      },
    ];
  },
  outputFileTracingRoot: path.resolve(process.cwd()),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
