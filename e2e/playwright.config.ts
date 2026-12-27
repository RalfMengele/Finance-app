import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  globalSetup: "./coverage.ts",
  globalTeardown: "./coverage-report.ts",
  // All tests share one database, which each test empties first.
  workers: 1,
  timeout: 20_000,
  reporter: "list",
  use: {
    baseURL: "http://localhost:8080",
    viewport: { width: 1440, height: 900 },
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    screenshot: "only-on-failure",
  },
});
