import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // The package refuses to load outside a React server, and these tests have none.
      "server-only": path.resolve(import.meta.dirname, "tests/unit/server-only.ts"),
    },
  },
  test: { include: ["tests/unit/**/*.test.ts"] },
})
