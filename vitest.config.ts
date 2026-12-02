import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.spec.ts", "src/**/*.spec.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: [
        "src/app/api/health/route.ts",
        "src/lib/api/cookies.ts",
        "src/lib/api/error-presenter.ts",
        "src/lib/api-client.ts",
        "src/lib/safe-redirect.ts",
        "src/features/auth/schemas.ts",
        "src/features/auth/api.ts",
        "src/features/auth/session.ts",
      ],
      thresholds: {
        lines: 80,
        branches: 75,
        functions: 80,
      },
    },
  },
});
