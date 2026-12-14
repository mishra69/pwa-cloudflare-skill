import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Claude's cloud sandbox ships Chromium here; elsewhere Playwright uses its own download.
const sandboxChromium = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1, // the tests share one local database
  timeout: 60_000,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:4310",
    timezoneId: "America/Chicago", // not UTC, so offset bugs show
    viewport: { width: 390, height: 844 }, // an iPhone
    permissions: ["microphone"],
    launchOptions: {
      ...(existsSync(sandboxChromium) ? { executablePath: sandboxChromium } : {}),
      // A fake camera and microphone, without permission prompts.
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
    },
  },
  webServer: {
    command: "scripts/e2e-server.sh",
    url: "http://localhost:4310/",
    timeout: 180_000,
    reuseExistingServer: false,
    stdout: process.env.E2E_SERVER_LOG ? "pipe" : "ignore",
  },
});
