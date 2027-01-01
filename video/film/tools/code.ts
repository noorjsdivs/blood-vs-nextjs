// Photographs the code of every part in the real VS Code of this computer, with its theme, icons and font.
//   node video/film/tools/code.ts [03 11 ...]     writes public/code/NN/… and public/code/NN.json
// Give each part its own run: a window that has seen another part can lose track of the replaced files.
// It runs in a temporary profile, so the own settings, windows and extensions of this computer are only read.
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { chromium } from "../../../tests/node_modules/@playwright/test/index.mjs";
import { parts, read } from "../../tools/lib.ts";
import { after, files, REPO, STEPS } from "../../tools/steps.ts";

const FILM = join(import.meta.dirname, ".."), OUT = join(FILM, "public/code"), HOME = join(tmpdir(), `film-vscode-${process.pid}`), PORT = 47811 + (process.pid % 900), DEV = PORT + 1000;
/** The window, in points of the film. */
const W = 1200, H = 890, SIDE = 250, CHUNK = 2400;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : parts.map((p) => p.id);
mkdirSync(join(HOME, "user/User"), { recursive: true }); mkdirSync(join(HOME, "ext"), { recursive: true });
for (const e of ["anomalyco.blood-0.1.0", "sumitsaha.learn-with-sumit-theme-12.1.0", "pkief.material-icon-theme-5.41.0"]) symlinkSync(join(homedir(), ".vscode/extensions", e), join(HOME, "ext", e));
cpSync(join(import.meta.dirname, "vscode"), join(HOME, "ext/helper"), { recursive: true });
cpSync(join(import.meta.dirname, "vscode/settings.json"), join(HOME, "user/User/settings.json"));
const work = join(HOME, "hundred"); mkdirSync(work);
const env: NodeJS.ProcessEnv = { ...process.env, FILM_PORT: String(PORT) };
for (const k of Object.keys(env)) if (k.startsWith("VSCODE_") || k === "ELECTRON_RUN_AS_NODE") delete env[k];
const app = spawn("/Applications/Visual Studio Code.app/Contents/MacOS/Code", [`--user-data-dir=${HOME}/user`, `--extensions-dir=${HOME}/ext`, `--remote-debugging-port=${DEV}`, "--disable-workspace-trust", "--skip-welcome", "--skip-release-notes", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--new-window", work], { env, stdio: "ignore" });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
let stuck: (() => Promise<unknown>) | undefined;
const until = async <T>(what: string, f: () => Promise<T | null | undefined | false>, ms = 20000): Promise<T> => { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) { const v = await f().catch(() => null); if (v) return v; } await stuck?.(); throw new Error(`Waited too long: ${what}`); };
try {
  const browser = await until("VS Code", () => chromium.connectOverCDP(`http://127.0.0.1:${DEV}`));
  const page = await until("its window", async () => browser.contexts().flatMap((c) => c.pages()).find((p) => p.url().includes("workbench")));
  const ask = (m: object) => until("the helper", async () => { const r = await fetch(`http://127.0.0.1:${PORT}`, { method: "POST", body: JSON.stringify(m) }); return r.ok; });
  const cdp = await page.context().newCDPSession(page);
  const size = (height: number) => cdp.send("Emulation.setDeviceMetricsOverride", { width: W, height, deviceScaleFactor: 2, mobile: false });
  stuck = async () => { writeFileSync(join(tmpdir(), "film-vscode-stuck.png"), await page.screenshot()); console.log(await page.evaluate(() => [document.querySelector(".tab.active")?.textContent, [...document.querySelectorAll(".monaco-list-row.selected")].map((e) => e.textContent), document.querySelectorAll(".editor-instance .view-line").length])); };
  await ask({}); await size(H);
  await page.evaluate(() => { const s = new CSSStyleSheet(); s.replaceSync("[id=\"status.problemsVisibility\"]{display:none!important} .cursors-layer,.notifications-toasts,.scrollbar,.monaco-hover{display:none!important} .monaco-list-row.focused{outline:none!important}"); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; });
  // The explorer as wide as the film wants it.
  const edge = await until("the explorer", () => page.evaluate(() => { const r = document.querySelector(".part.sidebar")?.getBoundingClientRect(); return r && r.width > 50 ? r.right : null; }));
  const left = await page.evaluate(() => document.querySelector(".part.sidebar")!.getBoundingClientRect().left);
  await page.mouse.move(edge, 400); await page.mouse.down(); await page.mouse.move(edge - 20, 400); await page.mouse.move(left + SIDE, 400, { steps: 4 }); await page.mouse.up(); await page.mouse.move(600, 8);
  for (const c of ["outline.removeView", "timeline.removeView"]) await ask({ command: c }).catch(() => {});
  const shoot = async (file: string, clip: { x: number; y: number; width: number; height: number }) => writeFileSync(file, Buffer.from((await cdp.send("Page.captureScreenshot", { format: "webp", quality: 92, clip: { ...clip, scale: 1 } })).data, "base64"));
  for (const id of ids) {
    const part = parts.find((p) => p.id === id)!, spec = JSON.parse(readFileSync(join(FILM, `public/specs/${id}.json`), "utf8")), began = Date.now();
    const step = (STEPS.find((s) => s.id === part.step) ?? STEPS.at(-1)!).id, known = files(step);
    const shown = Object.keys(spec.files).filter((f) => known.includes(`sneaker-drop/${f}`));
    void read;
    if (!part.step || !shown.length) continue;
    await ask({ command: "workbench.action.closeAllEditors" });
    for (const top of ["blood", "next", "shared"]) rmSync(join(work, top), { recursive: true, force: true });
    for (const f of known) {
      const to = join(work, f.replace("sneaker-drop/", "")), text = after(step, f);
      mkdirSync(dirname(to), { recursive: true });
      if (text == null || /\.(woff2|png|jpg)$/.test(f)) { if (existsSync(join(REPO, f))) cpSync(join(REPO, f), to); } else writeFileSync(to, `${text.trimEnd()}\n`);
    }
    const out = join(OUT, id); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
    const index: Record<string, unknown> = {};
    for (const [k, f] of shown.entries()) {
      const text = after(step, `sneaker-drop/${f}`)!.trimEnd().split("\n"), name = f.split("/").at(-1)!;
      await size(H); await ask({ file: f, line: 1 });
      let asked = Date.now();
      // Right after every tab was closed, VS Code can lose the first request.
      const area = await until(`${f} in the editor`, async () => { if (Date.now() - asked > 2000) { asked = Date.now(); await ask({ file: f, line: 1 }); } return page.evaluate((name) => { const e = document.querySelector(".editor-instance .monaco-editor .overflow-guard"), tab = document.querySelector(".tab.active .label-name"); if (!e || tab?.textContent !== name || !document.querySelector(".monaco-list-row.selected")?.textContent?.includes(name)) return null; const r = e.getBoundingClientRect(), t = e.querySelector(".lines-content")!.getBoundingClientRect(); return e.querySelector(".view-line") ? { x: r.x, y: r.y, width: r.width, height: r.height, text: t.x } : null; }, name); });
      await wait(k ? 260 : 900); // The colors come a moment after the words.
      await shoot(join(out, `${k}-window.webp`), { x: 0, y: 0, width: W, height: H });
      // The whole file at once: the window becomes as high as the file is long.
      const high = area.y + text.length * 30 * 1.5 + 200;
      await size(Math.ceil(high));
      const lines = await until(`every line of ${f}`, () => page.evaluate(([n, top]) => {
        const numbers = [...document.querySelectorAll(".editor-instance .margin-view-overlays .line-numbers")].map((e) => [Number(e.textContent), e.getBoundingClientRect().y - top] as const).filter(([x]) => x > 0).sort((a, b) => a[0] - b[0]);
        const rows = [...document.querySelectorAll(".editor-instance .view-line")].map((e) => ({ y: e.getBoundingClientRect().y - top, w: e.querySelector("span")?.getBoundingClientRect().width ?? 0 })).sort((a, b) => a.y - b.y);
        const last = numbers.at(-1)?.[0] ?? 0;
        return last >= n ? numbers.slice(0, n).map(([, y], k) => rows.filter((r) => r.y > y - 2 && r.y < (numbers[k + 1]?.[1] ?? 1e9) - 2).map((r) => [Math.round(r.y * 10) / 10, Math.round(r.w * 10) / 10])) : null;
      }, [text.length, area.y] as const));
      await wait(260);
      const end = lines.at(-1)!.at(-1)![0]! + 30, chunks = Math.ceil(end / CHUNK);
      for (let c = 0; c < chunks; c++) await shoot(join(out, `${k}-${c}.webp`), { x: area.x, y: area.y + c * CHUNK, width: area.width, height: Math.min(CHUNK, end - c * CHUNK) });
      index[f] = { k, chunks, end, lines, area: [area.x, area.y, area.width, H - area.y - (H - area.y - area.height)], text: area.text - area.x };
    }
    writeFileSync(join(OUT, `${id}.json`), JSON.stringify({ chunk: CHUNK, files: index }));
    console.log(`${id}: ${shown.length} files, ${((Date.now() - began) / 1000).toFixed(1)} s`);
  }
  await browser.close();
} finally { app.kill(); await wait(600); rmSync(HOME, { recursive: true, force: true }); }
