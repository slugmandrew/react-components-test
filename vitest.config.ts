import react from "@vitejs/plugin-react"
import tsconfigPaths from "vite-tsconfig-paths"
import { defineConfig } from "vitest/config"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import { playwright } from "@vitest/browser-playwright"

const dirname = typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url))

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    // Retry a failed test a couple of times before giving up. The Storybook browser project is
    // occasionally flaky on CI — a one-off Chromium page hiccup on a single story file, a different
    // one each run — despite disk and memory being healthy. A retry lets a transient failure recover
    // instead of failing the whole build. (We deliberately do NOT set fileParallelism: false here:
    // forcing every story through one long-lived browser session made it crash late in the run;
    // letting Vitest spread files across fresh browser instances is more stable.)
    retry: 2,
    coverage: {
      provider: "v8",
      // json-summary -> coverage-summary.json (consumed by build/scripts/buildCoverageSite.cjs),
      // cobertura -> cobertura-coverage.xml (Azure DevOps Code Coverage tab), html -> the hosted report.
      reporter: ["text", "json", "html", "cobertura", "json-summary"],
      include: ["src/lib/**/*.{ts,tsx}"],
      // Stories aren't product code; test-utils are exercised by Playwright (not the Vitest
      // browser suite), so they'd otherwise report as uncovered.
      exclude: ["src/lib/**/*.stories.tsx", "src/lib/test-utils/**", "src/lib/components/AppSwitcher/**"],
    },
    projects: [
      {
        extends: true,
        test: {
          globals: true,
          environment: "jsdom",
          setupFiles: ["./tests/setup.ts"],
          dir: "./tests",
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({
              // Chromium keeps renderer shared memory in /dev/shm, which is tiny on cloud CI agents
              // (often 64MB). Exhausting it makes the page crash mid-run ("Browser connection was
              // closed while running tests"). --disable-dev-shm-usage routes that to a regular temp
              // file instead (which TMPDIR points at the data disk), keeping the browser stable.
              launchOptions: {
                args: ["--disable-dev-shm-usage"],
              },
            }),
            instances: [
              {
                browser: "chromium",
              },
            ],
          },
        },
      },
    ],
  },
})
