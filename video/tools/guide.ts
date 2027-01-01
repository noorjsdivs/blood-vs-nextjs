// Writes build.md: every step of the build with all its code. Run `node video/tools/guide.ts` after a change in a store or in steps.ts.
// `node video/tools/guide.ts --check` only says whether build.md is up to date.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, files, STEPS } from "./steps.ts";

const LANGUAGE: Record<string, string> = { ts: "ts", tsx: "tsx", mjs: "js", json: "json", css: "css", sh: "sh", blood: "rust" };
const copied = new Set(STEPS.flatMap((s) => s.copy ?? []));
const temp = mkdtempSync(join(tmpdir(), "guide-"));

/** What changed in a file, with two lines around it, so you can find the place. */
function changes(before: string, now: string) {
  writeFileSync(join(temp, "a"), before); writeFileSync(join(temp, "b"), now);
  const { stdout } = spawnSync("diff", ["-U2", join(temp, "a"), join(temp, "b")], { encoding: "utf8" });
  return stdout.split("\n").slice(2).map((l) => (l.startsWith("@@") ? "@@" : l)).join("\n").trimEnd().replace(/^@@\n/, "");
}

let out = `# Build both stores from an empty folder

Made by \`node video/tools/guide.ts\` from the real store files. Don't edit it by hand.

After the last step, your files are exactly the ones in this repo. \`node video/tools/follow.ts <empty folder>\` follows all steps, builds every one that runs, and compares the result.

**You need:** a Mac with an Apple chip, Blood 0.0.28 (\`curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.28\`), Node.js 26, and \`wasm-ld\` (it comes with Rust, or \`brew install lld\`). Put the Tailwind program in \`.tools/\`, as [the README](../README.md#what-you-need) says.

**How to read the code:** a new file is shown in full. In a changed file, lines with \`+\` are new, lines with \`-\` go away, and the others help you find the place.

${STEPS.map((s, i) => `${i + 1}. [${s.title}](#step-${i + 1})`).join("\n")}
`;
STEPS.forEach((step, i) => {
  const before = STEPS[i - 1]?.id;
  out += `\n<a id="step-${i + 1}"></a>\n\n## Step ${i + 1}. ${step.title}\n`;
  if (step.copy) out += `\nCopy these from the repo, as they are:\n\n${step.copy.map((f) => `- [\`${f}\`](../${encodeURI(f).replace(/\[/g, "%5B").replace(/\]/g, "%5D")})`).join("\n")}\n`;
  for (const file of files(step.id)) {
    if (copied.has(file)) continue;
    const now = after(step.id, file)!, old = before ? after(before, file) : null;
    if (old === now) continue;
    const fence = now.includes("```") ? "````" : "```";
    out += old === null
      ? `\n**New: \`${file}\`**\n\n${fence}${LANGUAGE[file.split(".").at(-1)!] ?? ""}\n${now.trimEnd()}\n${fence}\n`
      : `\n**Change: \`${file}\`**\n\n${fence}diff\n${changes(old, now)}\n${fence}\n`;
  }
  const side = step.id.startsWith("b-") ? "blood" : "next";
  if (step.run) out += `\n**Run** in \`sneaker-drop/${side}\`:\n\n\`\`\`sh\n${step.run.join("\n")}\n\`\`\`\n`;
  out += `\n**Now:** ${step.works}${step.check ? ` Open http://127.0.0.1:${side === "blood" ? 4101 : 4201}${step.check[0]!.path}` : ""}\n`;
});
rmSync(temp, { recursive: true });

const file = join(import.meta.dirname, "../build.md");
if (process.argv.includes("--check")) {
  const same = readFileSync(file, "utf8") === out;
  console.log(same ? "build.md is up to date" : "build.md is old. Run node video/tools/guide.ts");
  process.exit(same ? 0 : 1);
}
writeFileSync(file, out);
console.log(`build.md: ${STEPS.length} steps, ${out.split("\n").length} lines`);
