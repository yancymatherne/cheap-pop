import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML/JS only, written to out/ and served by GitHub Pages as a project site.
  output: "export",
  basePath: "/cheap-pop",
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
