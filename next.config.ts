import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.37', '100.97.12.73'],
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "/newportfolio",
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.GITHUB_SHA || Date.now().toString(),
  },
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
