import { defineConfig } from "@playwright/test";
import type { Options } from "./app.ts";

export default defineConfig<Options>({
  testDir: ".",
  fullyParallel: true,
  workers: 6,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [["list"]],
  use: { channel: "chrome", trace: "retain-on-failure", viewport: { width: 1440, height: 900 }, colorScheme: "dark" },
  projects: [
    { name: "blood", use: { stack: "blood" } },
    { name: "next", use: { stack: "next" } },
  ],
});
