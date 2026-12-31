// Production build time and deploy size.
//   clean:  no build output and no compiler cache. Packages are already downloaded in both.
//   repeat: no build output, caches kept.
// Usage: node build.ts clean|repeat
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { ROOT, alternate, save, sh } from "./lib.ts";

const mode = process.argv[2];
if (mode !== "clean" && mode !== "repeat") throw new Error("say clean or repeat");
const kb = (path: string) => Number(sh("du", ["-skA", join(ROOT, path)]).split(/\s/)[0]);

const rows = await alternate(async (stack, run) => {
  const env = { ...process.env };
  let cache = "";
  if (stack === "blood") {
    rmSync(join(ROOT, "apps/blood/dist"), { recursive: true, force: true });
    if (mode === "clean") {
      // Blood refuses a cache inside the project
      cache = mkdtempSync(join(process.env.TMPDIR ?? "/tmp", "livevote-build-"));
      env.BLOOD_CACHE_DIR = cache;
      env.BLOOD_PKG_CACHE = join(homedir(), ".cache/blood/v1/pkgs");
    }
  } else {
    for (const f of mode === "clean" ? [".next"] : [".next/standalone", ".next/static", ".next/server"]) rmSync(join(ROOT, "apps/next", f), { recursive: true, force: true });
  }
  const [cmd, args] = stack === "blood" ? ["./build.sh", []] : ["npm", ["run", "build"]];
  const t = performance.now();
  const r = spawnSync(cmd as string, args as string[], { cwd: join(ROOT, "apps", stack), env, encoding: "utf8" });
  const seconds = (performance.now() - t) / 1000;
  if (cache) rmSync(cache, { recursive: true });
  if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  console.log(stack, run, seconds.toFixed(1));
  const deploy = stack === "blood" ? "apps/blood/dist" : "apps/next/.next/standalone";
  return { seconds, deployKB: kb(deploy), ...(stack === "next" && { sharpKB: kb(`${deploy}/apps/next/node_modules/@img`) + kb(`${deploy}/apps/next/node_modules/sharp`) }) };
});
save(`build-${mode}`, `${mode} production build in seconds, and deploy folder in KB (Node.js itself not included).`, rows);
