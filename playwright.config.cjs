const { defineConfig, devices } = require("@playwright/test");
const port = Number(process.env.PORT || 4173);
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
module.exports = defineConfig({
  testDir: "./e2e",
  timeout: 60000,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: externalBaseURL || `http://127.0.0.1:${port}`, reducedMotion: "reduce", trace: "retain-on-failure" },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-small-mobile", use: { ...devices["Pixel 7"], viewport: { width: 320, height: 740 } } },
    { name: "webkit-mobile", use: { ...devices["iPhone 13"] } },
  ],
  webServer: externalBaseURL ? undefined : { command: "node scripts/serve-build.mjs", url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
