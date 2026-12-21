import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.37', '100.97.12.73'],
  output: "export",
  basePath: BASE_PATH,
  images: {
    unoptimized: true,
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
