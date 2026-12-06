import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* This app is almost entirely per-request dynamic data (auth, live votes,
     ticket state), so Cache Components/PPR fights the grain more than it helps. */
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
