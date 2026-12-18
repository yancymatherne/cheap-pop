import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The app's `@/` imports, as tsconfig.json maps them, so tests can import components.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("src", import.meta.url)) } },
});
