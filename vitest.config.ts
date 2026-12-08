import { defineConfig } from "vitest/config";

// One project per workspace package, so `pnpm test` at the root runs them all
// and a package can add its own vitest.config.ts when it needs different settings.
export default defineConfig({
  test: {
    projects: ["packages/*", "apps/*"],
  },
});
