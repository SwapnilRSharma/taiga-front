import { defineConfig } from "@playwright/test";

const PORT = 4173;
const hasExternalBaseURL = !!process.env.E2E_BASE_URL;

const config = defineConfig({
  testDir: "./playwright",
  timeout: 30_000,
  use: {
    baseURL:
      process.env.E2E_BASE_URL || `http://127.0.0.1:${PORT}/`,
    video: "on",
    trace: "on",
    launchOptions: {
      slowMo: 1000,
    },
  },
});

if (!hasExternalBaseURL) {
  (config as any).webServer = {
    command: `npx gulp deploy && PORT=${PORT} node server.js`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 120_000,
  };
}

export default config;
