import { defineConfig } from "./playwright.ts";

// One worker: there is only one stage, because the stores allow only port 4400 to show them.
export default defineConfig({
  testDir: ".",
  testMatch: ["stage.spec.ts", "video.spec.ts"],
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 5_000 },
  reporter: [["list"]],
  use: { baseURL: "http://127.0.0.1:4400", channel: "chrome", trace: "retain-on-failure", viewport: { width: 1440, height: 900 }, colorScheme: "dark", extraHTTPHeaders: { "x-stage-guest": "tests" } },
});
