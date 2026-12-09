import type { NextConfig } from "next";

// The site is served under this path, and so is its data folder.
const basePath = "/cheap-pop";

const nextConfig: NextConfig = {
  // Static HTML/JS only, written to out/ and served by GitHub Pages as a project site.
  output: "export",
  basePath,
  // Lets the data client find the data folder. A path, not data: nothing is read at build time.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },

  // Workspace packages ship TypeScript source, so Next compiles them.
  transpilePackages: [
    "@cheap-pop/core",
    "@cheap-pop/schema",
    "@cheap-pop/games",
    "@cheap-pop/stats",
  ],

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
