import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // "Templates" became "Websites": keep old links working.
  async redirects() {
    return [
      { source: "/templates", destination: "/websites", permanent: true },
      { source: "/templates/:slug", destination: "/websites/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
