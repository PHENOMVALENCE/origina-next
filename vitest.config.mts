import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/*
 * Unit and design-system tests.
 *
 * Node environment, no DOM: everything here is a pure function or a check
 * against a source file. Component rendering and browser end-to-end tests
 * arrive with the features they cover, per
 * `docs/redevelopment/04-implementation-roadmap.md`.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
  },
});
