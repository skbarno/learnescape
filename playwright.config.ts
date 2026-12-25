import fs from "node:fs";
import { defineConfig } from "@playwright/test";

const systemChrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const hasSystemChrome = fs.existsSync(systemChrome);
const managedServer = process.env.PW_MANAGED_SERVER === "1";

export default defineConfig({
  testDir: "./tests",
  reporter: [["list"]],
  timeout: 15000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:3100",
    headless: true,
    launchOptions: {
      ...(hasSystemChrome ? { executablePath: systemChrome } : {}),
      args: ["--enable-webgl", "--ignore-gpu-blocklist", "--no-sandbox"],
    },
  },
  ...(managedServer
    ? {}
    : {
        webServer: {
          command: "node scripts/serve-out.mjs",
          url: "http://127.0.0.1:3100",
          reuseExistingServer: true,
          timeout: 15000,
        },
      }),
});
