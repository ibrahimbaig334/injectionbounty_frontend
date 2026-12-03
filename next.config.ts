import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dashboard fetches live network data on the client; static cache components
  // would block client hooks during prerender.
  cacheComponents: false,
  partialPrefetching: false,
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
