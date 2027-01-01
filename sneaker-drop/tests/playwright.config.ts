import { defineConfig } from "./playwright.ts";
import type { Options } from "./app.ts";

export default defineConfig<Options>({
  testDir: ".",
  testIgnore: ["stage.spec.ts", "video.spec.ts"], // They need the Mac for themselves. Run them with tests/stage.sh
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
