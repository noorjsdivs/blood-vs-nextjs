// Production build time.
//   clean:  no build output and no compiler cache. Packages are already downloaded in both.
//   repeat: no build output, caches kept.
// Usage: node build.ts clean|repeat
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { HERE, measure } from "./lib.ts";

const mode = process.argv[2];
if (mode !== "clean" && mode !== "repeat") throw new Error("say clean or repeat");

await measure(`build-${mode}`, `${mode} production build in seconds.`, async (stack) => {
  const env = { ...process.env };
  let cache = "";
  if (stack === "blood") {
    rmSync(join(HERE, "blood/dist"), { recursive: true, force: true });
    if (mode === "clean") {
      // Blood refuses a cache inside the project
      cache = mkdtempSync(join(process.env.TMPDIR ?? "/tmp", "hundred-build-"));
      env.BLOOD_CACHE_DIR = cache;
      env.BLOOD_PKG_CACHE = join(homedir(), ".cache/blood/v1/pkgs");
    }
  } else {
    for (const f of mode === "clean" ? [".next"] : [".next/standalone", ".next/static", ".next/server"]) rmSync(join(HERE, "next", f), { recursive: true, force: true });
  }
  const [cmd, args] = stack === "blood" ? ["./build.sh", []] : ["npm", ["run", "build"]];
  const t = performance.now();
  const r = spawnSync(cmd as string, args as string[], { cwd: join(HERE, stack), env, encoding: "utf8" });
  const seconds = (performance.now() - t) / 1000;
  if (cache) rmSync(cache, { recursive: true });
  if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  return { seconds };
});
