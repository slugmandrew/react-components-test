import { defineConfig, devices } from "@playwright/test"

const baseURL = process.env.LOCALHOST_URL || "http://localhost:5173"
console.log("Using base URL: ", baseURL)

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: "./playwright/tests",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Utilise 75% of cores on CI. See package.json for a single worker override. */
  workers: process.env.CI ? "75%" : 4,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ["list", { printSteps: true }],
    ["html", { open: "never" }],
    ["junit", { outputFile: "test-results/results.xml" }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
    permissions: ["clipboard-read", "clipboard-write"],
    screenshot: "only-on-failure", // Take screenshot at the end of each failed test
    ignoreHTTPSErrors: true,
    headless: true,
  },
  /* Timeout for each test - Don't change this! */
  timeout: 15 * 1000,
  expect: { timeout: 5000 },
  /* Configure projects for major browsers */
  projects: [
    /* Test against channel browsers, not branded ones */
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],
  /* Start the local dev server before starting the tests */
  webServer: {
    command: "yarn start",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
