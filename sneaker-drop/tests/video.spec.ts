// The video walkthrough on the stage: /video and the notes at /notes.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { expect, type Page } from "./app.ts";
import { test } from "./playwright.ts";
import type { Compared } from "../bench/table.ts";
import type { Scene } from "../stage/video.ts";

// Asked from Node itself: Playwright's own loader can't load these files.
type Found = { file: string; first: number; last: number }[];
const { plan, code, n, speech, steps } = JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", `
  const { CODE, findLines, NUMBERS, readPlan } = await import(${JSON.stringify(new URL("../stage/video.ts", `file://${import.meta.dirname}/`).href)});
  const { parts, read } = await import(${JSON.stringify(new URL("../../video/tools/lib.ts", `file://${import.meta.dirname}/`).href)});
  const { STEPS } = await import(${JSON.stringify(new URL("../../video/tools/steps.ts", `file://${import.meta.dirname}/`).href)});
  const find = (parts) => parts.map((p) => ({ file: p.file.split("/").at(-1), first: findLines(p).first, last: findLines(p).last }));
  console.log(JSON.stringify({ speech: parts.map((p) => ({ title: p.title, step: p.step ?? null, paragraphs: read(p).paragraphs.map((q) => ({ scene: q.scene, presses: q.presses.length })) })), steps: STEPS.map((s) => s.id), plan: readPlan(), n: NUMBERS(), code: Object.values(CODE).flatMap((c) => [find(c.blood), find(c.next)]) }));
`], { encoding: "utf8" })) as { plan: Scene[]; code: Found[]; n: Record<string, Compared>; speech: { title: string; step: string | null; paragraphs: { scene: number | null; presses: number }[] }[]; steps: string[] };

let stage: ChildProcess, log = "";
test.beforeAll(async () => {
  stage = spawn(process.execPath, [`${import.meta.dirname}/../stage/stage.ts`], { env: { ...process.env, STAGE_GUEST: "tests" } });
  for (const out of [stage.stdout!, stage.stderr!]) out.on("data", (d) => (log += d));
  await expect.poll(() => log, { timeout: 15_000 }).toContain("The stage is open");
});
test.afterAll(async () => {
  const gone = new Promise((r) => stage.once("exit", r));
  stage.kill();
  await gone;
});

const at = (page: Page) => page.evaluate(() => location.hash);
const scene = (page: Page) => page.evaluate(() => document.querySelectorAll<HTMLElement>("[data-shot]")[Number(/\d+/.exec(location.hash)![0])]!.dataset.scene);

for (const [width, height] of [[1280, 720], [1920, 1080]] as const)
  test(`every picture and every step fits ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/video");
    const wrong: string[] = [], scenes = new Set<string>();
    for (let last = "", here = await at(page); here !== last; here = await at(page)) {
      last = here;
      scenes.add((await scene(page))!);
      const cut = await page.evaluate(() => {
        const shot = [...document.querySelectorAll<HTMLElement>("[data-shot]")].find((s) => !s.hidden);
        if (!shot) return [];
        // Everything you can see must be inside the window.
        return [...shot.querySelectorAll<HTMLElement>("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.bottom > innerHeight + 1 || r.top < -1 || r.right > innerWidth + 1); }).map((e) => `${e.tagName} ${Math.round(e.getBoundingClientRect().top)}-${Math.round(e.getBoundingClientRect().bottom)} ${e.textContent!.slice(0, 40)}`).slice(0, 2);
      });
      if (cut.length) wrong.push(`${here}: ${cut.join("; ")}`);
      if (process.env.SHOTS) { await page.waitForTimeout(350); await page.screenshot({ path: `${process.env.SHOTS}/video-${width}-${here.slice(1).replace(".", "-").padStart(4, "0")}.png` }); }
      await page.keyboard.press("ArrowRight");
    }
    expect(wrong).toEqual([]);
    expect([...scenes]).toEqual(plan.map((p) => String(p.n)));
  });

test("the spoken text presses next as often as its scene needs, and covers every build step", async ({ page }) => {
  await page.goto("/video");
  const states: Record<string, number> = {};
  for (let last = "", here = await at(page); here !== last; here = await at(page)) {
    last = here;
    const now = (await scene(page))!;
    states[now] = (states[now] ?? 0) + 1;
    await page.keyboard.press("ArrowRight");
  }
  const presses: Record<string, number> = {};
  for (const { scene, presses: n } of speech.flatMap((s) => s.paragraphs)) if (scene || n) presses[scene ?? "none"] = (presses[scene ?? "none"] ?? 0) + n;
  // Scenes 1 to 4 and 11 are only in the short version, so nobody opens them here. The intro has its own pictures in video/film.
  for (const [n, count] of Object.entries(presses)) expect(count, `scene ${n}`).toBe((states[n] ?? 0) - 1);
  expect(Object.keys(presses)).toEqual(["5", "6", "7", "8", "9", "10", "12"]);
  expect(speech.flatMap((s) => s.step ?? [])).toEqual(steps);
});

test("the build guide shows the real code", () => {
  expect(execFileSync(process.execPath, [`${import.meta.dirname}/../../video/tools/guide.ts`, "--check"], { encoding: "utf8" })).toContain("up to date");
});

test("every script keeps the rules of the voice and is up to date", () => {
  for (const tool of ["check.ts", "compile.ts", "plan.ts"])
    expect(execFileSync(process.execPath, [`${import.meta.dirname}/../../video/tools/${tool}`, tool === "check.ts" ? "all" : "--check"], { encoding: "utf8" })).toMatch(/\n0 warnings|up to date/);
});

test("the opening gives no names away, and scene 8 shows them", async ({ page }) => {
  await page.goto("/video");
  const stagePage = page.frameLocator("#frame-stage iframe");
  await expect(stagePage.getByText("Which one is Next.js?")).toBeVisible();
  await expect(stagePage.getByText("Store A", { exact: true }).first()).toBeVisible();
  // The closed window with the explanations has the names in it, so only what can be seen counts.
  await expect(stagePage.getByText(/Blood|Next\.js(?!\?)/).filter({ visible: true })).toHaveCount(0);
  await expect(stagePage.getByRole("button", { name: "What is happening?" })).toBeHidden();
  await page.keyboard.press("7");
  await expect(stagePage.getByText("Live stock on slow 4G")).toBeVisible();
  await expect(stagePage.getByText("Memory of the server")).toBeHidden();
  await page.keyboard.press("8");
  await expect(stagePage.getByText("Memory of the server")).toBeVisible();
  await expect(stagePage.getByText("Blood", { exact: true }).first()).toBeVisible();
});

test("scene 4 buys by hand, also with JavaScript switched off, and a new visit starts with a full shelf", async ({ page }) => {
  const buy = async (frame: string) => {
    const shop = page.frameLocator(`#frame-${frame} iframe`);
    await expect(shop.locator(".text-count")).toHaveText("100");
    await shop.locator("label.size", { has: page.locator('input[value="43"]') }).click();
    await shop.getByRole("button", { name: /^Buy/ }).click();
    await expect(shop.getByRole("heading", { name: "Pair 1 of 100 is yours" })).toBeVisible();
  };
  await page.goto("/video");
  await page.keyboard.press("4");
  await buy("shop");
  await page.locator("body").focus();
  await page.evaluate(() => window.focus());
  await page.evaluate(() => dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" })));
  // Without JavaScript the button can't name the size, and nothing says the page is live.
  await expect(page.frameLocator("#frame-noscript iframe").getByRole("button", { name: "Buy for $140" })).toBeVisible();
  await buy("noscript");
  await page.goto("/video#3.0");
  await page.reload();
  await page.keyboard.press("4");
  await expect(page.frameLocator("#frame-shop iframe").locator(".text-count")).toHaveText("100");
});

test("the notes follow the video, and their buttons move it", async ({ context }) => {
  const video = await context.newPage(), notes = await context.newPage();
  await notes.goto("/notes");
  await expect(notes.getByText("Open /video in another window")).toBeVisible();
  await video.goto("/video");
  await expect(notes.getByRole("heading", { level: 1 })).toHaveText("1. 1,000 people, 100 pairs");
  await notes.getByRole("button", { name: "Next" }).click();
  await expect(notes.getByRole("heading", { level: 1 })).toHaveText("2. What is Blood, and the rules");
  await expect(notes.locator("#steps")).toHaveText("Picture 2 of 22, step 0 of 3");
  await notes.keyboard.press("ArrowRight");
  await expect(notes.locator("#steps")).toHaveText("Picture 2 of 22, step 1 of 3");
  await expect(video.getByText("The server is one program.")).toBeVisible();
  await expect(video.getByText("Only days old.")).toBeHidden();
  await notes.getByRole("button", { name: "The full table" }).click();
  await expect(video.getByRole("heading", { name: "The full table" })).toBeVisible();
  // A reload stays on the same picture.
  await notes.keyboard.press("ArrowRight");
  const here = await at(video);
  await video.reload();
  expect(await at(video)).toBe(here);
});

test("the plan names the right lines and the right numbers", () => {
  const body = (scene: number) => plan.find((p) => p.n === scene)!.body;
  // A single line far above the function, like a prepared query, isn't in the plan's range.
  for (const found of code) {
    const parts = found.length > 1 && found[1]!.first - found[0]!.last > 30 ? found.slice(1) : found;
    expect(body(5)).toContain(`[${parts[0]!.file}, ${parts[0]!.first} to ${parts.at(-1)!.last}]`);
  }
  const rows = { 6: [n.dropCode, n.dropAll], 11: [n.dropCode, n.memory, n.deploy, n.lines] };
  for (const [scene, all] of Object.entries(rows)) for (const c of all) expect(body(Number(scene))).toMatch(new RegExp(`\\| \\**${c!.blood.text.replace(".", "\\.")}\\** \\| \\**${c!.next.text.replace(".", "\\.")}`));
});
