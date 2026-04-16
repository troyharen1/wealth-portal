import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  // Look for test files in the tests/ directory
  testDir: "./tests",

  // Run each test with a 30-second timeout
  timeout: 30_000,

  // Fail the build if any test.only() is left in CI
  forbidOnly: !!process.env.CI,

  // Retry once on failure (helps with flaky network-dependent pages)
  retries: 1,

  // Reporter: show each test name in the terminal
  reporter: "list",

  use: {
    // Base URL so tests can use relative paths like page.goto("/")
    baseURL: "http://localhost:3000",

    // Capture a screenshot when a test fails (saved in test-results/)
    screenshot: "only-on-failure",

    // Record a trace on first retry — great for debugging in VS Code
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // Start the dev server automatically before running tests
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
