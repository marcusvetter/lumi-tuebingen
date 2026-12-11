import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke tests run against the exported static site, which is what GitHub Pages
 * serves. `pnpm test` builds it first; in CI the build step runs before
 * `pnpm test:ci`.
 */
const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    // Serving `out/` rather than using `next dev` keeps the tests close to the
    // production site and makes the generated routes discoverable (see
    // tests/smoke.spec.ts).
    command: `pnpm exec serve out --listen ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
