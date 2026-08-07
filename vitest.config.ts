import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

/**
 * Vitest configuration for the unit test suite.
 *
 * - Targets `node`: tests cover server-side business logic only (auth
 *   validation, billing/access rules, payment handling) — no DOM needed.
 * - Maps the project's TypeScript path aliases so modules resolve the same
 *   way they do under Next.js.
 * - Rewrites the `server-only` package to a no-op so server-bound modules
 *   (e.g. Payload data access) can be imported in the test environment.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      "@payload-config": fileURLToPath(
        new URL("./payload.config.ts", import.meta.url),
      ),
      "server-only": fileURLToPath(
        new URL("./vitest/noop-server-only.ts", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
  },
});
