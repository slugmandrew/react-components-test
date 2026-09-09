import { defineConfig } from "vitest/config"
import baseConfig from "./vitest.config"

// Local diagnostic run: component tests only, with coverage scoped to component source and written
// to coverage-components/. Reuses the base plugins and coverage settings (provider, reporters,
// exclusions) and the "unit" project's jsdom environment, overriding only what is specific to this
// focused run. Kept as its own config so the package.json script stays a bare `vitest run -c ...`.
export default defineConfig({
  plugins: baseConfig.plugins,
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    dir: "./tests/components",
    coverage: {
      ...baseConfig.test?.coverage,
      enabled: true,
      include: ["src/lib/components/**/*.{ts,tsx}"],
      reportsDirectory: "coverage-components",
    },
  },
})
