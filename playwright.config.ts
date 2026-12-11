import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL || "http://localhost:9000/";

export default defineConfig({
  testDir: "./e2e-playwright",
  timeout: 30_000,
  use: {
    baseURL,
    video: "on",
    trace: "on",
    launchOptions: {
      slowMo: 1000,
    },
  },
});
