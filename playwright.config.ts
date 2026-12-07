import { defineConfig } from "@playwright/test";

// The factory stands up the full taiga stack (this branch built in) and sets E2E_BASE_URL to the
// live preview URL. No webServer here — we drive the already-running stack, not a local build.
export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  reporter: "json",
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:9000/",
    video: "on", // the factory attaches this walkthrough to the PR
    trace: "on",
    launchOptions: { slowMo: 600 },
  },
});
