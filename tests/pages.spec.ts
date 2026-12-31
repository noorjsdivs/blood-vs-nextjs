import { type Page, expect, openPoll, option, test } from "./app.ts";

const DARK = "rgb(11, 12, 10)";
const LIGHT = "rgb(244, 245, 240)";
const background = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);

test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => { throw e; });
});

test("home: newest first, totals and status", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("LiveVote");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Polls");
  const items = page.getByRole("main").getByRole("listitem");
  await expect(items).toHaveCount(5);
  await expect(items.nth(0)).toContainText("When should the next stream start?");
  await expect(items.nth(0)).toContainText("0 votes");
  await expect(items.nth(1)).toContainText(/Closed\s*373 votes/);
  await expect(items.nth(4)).toContainText(/Open\s*684 votes/);
  await items.nth(3).getByRole("link").click();
  await expect(page).toHaveURL(/\/p\/2$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tabs or spaces?");
  await expect(page).toHaveTitle("Tabs or spaces? | LiveVote");
});

test("home: no polls", async ({ page, app }) => {
  await app.stop();
  for (const t of ["votes", "options", "polls"]) app.sql(`DELETE FROM ${t}`);
  await app.start();
  await page.goto("/");
  await expect(page.getByText("No polls yet.")).toBeVisible();
  await expect(page.getByText("Create the first one.")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "New poll" })).toBeVisible();
});

test("vote, change the vote, and find it again after a reload", async ({ page }) => {
  await openPoll(page, 1);
  await expect(page.getByText("Tap an option to vote.")).toBeVisible();
  await expect(option(page, "Error")).toContainText(/Leading\s*243 votes/);
  await option(page, "Loading").click();
  await expect(option(page, "Loading")).toHaveAttribute("aria-pressed", "true");
  await expect(option(page, "Loading")).toContainText("119 votes");
  await expect(page.getByText("You voted for Loading. Tap another option to change it.")).toBeVisible();
  await option(page, "Empty").click();
  await expect(option(page, "Empty")).toContainText("208 votes");
  await expect(option(page, "Loading")).toContainText("118 votes");
  await expect(option(page, "Loading")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("685 votes")).toBeVisible();
  await page.reload();
  await expect(option(page, "Empty")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("You voted for Empty.")).toBeVisible();
});

test("leave after voting, come back, and the vote is still there", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Which state do most apps/ }).click();
  await option(page, "Loading").click();
  await expect(option(page, "Loading")).toContainText("119 votes");
  await page.getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("About LiveVote");
  await page.goBack();
  await expect(option(page, "Loading")).toContainText("119 votes");
  await expect(option(page, "Loading")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "LiveVote" }).click();
  await expect(page.getByRole("main").getByRole("listitem").nth(4)).toContainText("685 votes");
});

test("live update in a second window, with a new leader", async ({ page, browser, app }) => {
  const other = await (await browser.newContext({ baseURL: app.url })).newPage();
  await openPoll(page, 5);
  await openPoll(other, 5);
  await expect(other.getByText("No votes yet. Tap an option to cast the first one.")).toBeVisible();
  await expect(other.locator("[data-lead]")).toHaveCount(0);
  await option(page, "Morning").click();
  await expect(option(other, "Morning")).toContainText(/Leading\s*1 vote\s*100%/);
  await option(other, "Evening").click();
  for (const p of [page, other]) {
    await expect(p.getByText("Tied", { exact: true })).toHaveCount(2);
    await expect(p.locator("[data-lead]")).toHaveCount(2);
  }
  await option(page, "Evening").click();
  await expect(option(other, "Evening")).toContainText(/Leading\s*2 votes\s*100%/);
  await expect(option(other, "Morning")).not.toHaveAttribute("data-lead");
  await expect(option(other, "Evening")).toHaveAttribute("aria-pressed", "true");
  await other.context().close();
});

test("quick taps: only the last one counts", async ({ page, app }) => {
  await openPoll(page, 1);
  for (const label of ["Loading", "Empty", "Error", "Offline"]) await option(page, label).click();
  await expect(option(page, "Offline")).toContainText("117 votes");
  await expect(page.getByText("You voted for Offline.").first()).toBeVisible();
  expect(app.sql("SELECT option_id FROM votes WHERE poll_id = 1 AND voter NOT LIKE 'seed%'")).toMatchObject([{ option_id: 4 }]);
});

test("server goes away and comes back", async ({ page, app }) => {
  await openPoll(page, 1);
  await expect(page.getByText("Live", { exact: true })).toBeVisible();
  await app.stop();
  await expect(page.getByText("Reconnecting", { exact: true })).toBeVisible();
  await expect(page.getByText("The connection dropped. Results will update when it returns.")).toBeVisible();
  await option(page, "Loading").click();
  await expect(page.getByRole("alert").filter({ hasText: "Your vote wasn't saved. Check your connection and tap the option again." })).toBeVisible();
  await expect(option(page, "Loading")).toHaveAttribute("aria-pressed", "false");
  await app.start();
  await app.vote(1, 4);
  await expect(page.getByText("Live", { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(option(page, "Offline")).toContainText("117 votes");
  await option(page, "Loading").click();
  await expect(option(page, "Loading")).toContainText("119 votes");
  await expect(page.getByText("Your vote wasn't saved.")).toHaveCount(0);
});

test("closed poll: results only", async ({ page, app }) => {
  const streams: string[] = [];
  page.on("request", (r) => { if (r.url().endsWith("/live")) streams.push(r.url()); });
  await page.goto("/p/4");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Voting has ended.")).toBeVisible();
  await expect(option(page, "Dhaka")).toContainText(/Winner\s*171 votes\s*46%/);
  await expect(option(page, "Dhaka")).toBeDisabled();
  expect(streams).toEqual([]);
  // Closed while someone is looking at it
  await openPoll(page, 1);
  app.sql("UPDATE polls SET closed = 1 WHERE id = 1");
  await option(page, "Loading").click();
  await expect(page.getByRole("alert").filter({ hasText: "This poll has just closed. Your vote wasn't saved." })).toBeVisible();
  await expect(page.getByText("Closed", { exact: true })).toBeVisible();
});

test("create a poll", async ({ page }) => {
  await page.goto("/new", { waitUntil: "networkidle" });
  await page.getByLabel("Question").fill("Best time for a walk?");
  await page.getByLabel("Option 1", { exact: true }).fill("Dawn");
  await page.getByLabel("Option 2", { exact: true }).fill("Dusk");
  await page.getByRole("button", { name: "Add option" }).click();
  await expect(page.getByLabel("Option 3", { exact: true })).toBeFocused();
  await page.keyboard.type("Midnight");
  await page.getByRole("button", { name: "Create poll" }).click();
  await expect(page).toHaveURL(/\/p\/6$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Best time for a walk?");
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(3);
  await expect(page.getByText("No votes yet. Tap an option to cast the first one.")).toBeVisible();
});

test("create: messages, focus, and add and remove rows", async ({ page }) => {
  await page.goto("/new", { waitUntil: "networkidle" });
  const question = page.getByLabel("Question");
  const row = (n: number) => page.getByLabel(`Option ${n}`, { exact: true });
  await page.getByRole("button", { name: "Create poll" }).click();
  await expect(page.getByText("Write a question.")).toBeVisible();
  await expect(page.getByText("Add at least 2 options.")).toBeVisible();
  await expect(question).toBeFocused();
  await expect(question).toHaveAttribute("aria-invalid", "true");
  await expect(question).toHaveAccessibleDescription("Write a question.");
  await question.fill("x".repeat(141));
  await expect(page.getByText("Keep the question to 140 characters or fewer.")).toBeVisible();
  await question.fill("Fine?");
  await expect(question).not.toHaveAttribute("aria-invalid", "true");
  await row(1).fill("Yes");
  await row(2).fill("YES");
  await expect(row(2)).toHaveAccessibleDescription("This option is already in the list.");
  await expect(page.getByText("Add at least 2 options.")).toHaveCount(0);
  await page.getByRole("button", { name: "Create poll" }).click();
  await expect(row(2)).toBeFocused();
  await row(2).fill("n".repeat(61));
  await expect(page.getByText("Keep this option to 60 characters or fewer.")).toBeVisible();
  await row(2).fill("No");
  await expect(page.getByRole("button", { name: /^Remove/ })).toHaveCount(0);
  for (let n = 3; n <= 6; n++) {
    await page.getByRole("button", { name: "Add option" }).click();
    await row(n).fill(`Row ${n}`);
  }
  await expect(page.getByRole("button", { name: "Add option" })).toHaveCount(0);
  await page.getByRole("button", { name: "Remove option 3" }).click();
  await expect(row(2)).toBeFocused();
  await expect(row(3)).toHaveValue("Row 4");
  await expect(row(6)).toHaveCount(0);
  await page.getByRole("button", { name: "Create poll" }).click();
  await expect(page).toHaveURL(/\/p\/6$/);
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(5);
});

test("create: the server can't be reached", async ({ page, app }) => {
  await page.goto("/new", { waitUntil: "networkidle" });
  await page.getByLabel("Question").fill("Still here?");
  await page.getByLabel("Option 1", { exact: true }).fill("A");
  await page.getByLabel("Option 2", { exact: true }).fill("B");
  await app.stop();
  await page.getByRole("button", { name: "Create poll" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "The poll wasn't created. Check your connection and try again." })).toBeVisible();
  await expect(page.getByLabel("Question")).toHaveValue("Still here?");
  await expect(page.getByRole("button", { name: "Create poll" })).toBeEnabled();
});

test("theme: follows the system, then the button wins, on every page", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  expect(await background(page)).toBe(DARK);
  await page.emulateMedia({ colorScheme: "light" });
  expect(await background(page)).toBe(LIGHT);
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.getByRole("button", { name: "Use light theme" })).toBeVisible();
  await expect.poll(() => background(page)).toBe(DARK);
  await expect(page).toHaveURL(/\/about$/);
  for (const path of ["/", "/p/1", "/new", "/about", "/missing"]) {
    await page.goto(path);
    expect(await background(page), path).toBe(DARK);
  }
  const cookie = (await page.context().cookies()).find((c) => c.name === "theme")!;
  expect(cookie).toMatchObject({ value: "dark", path: "/", sameSite: "Lax", httpOnly: false });
  expect(cookie.expires).toBeGreaterThan(Date.now() / 1000 + 360 * 86400);
});

test("theme: no flash while a page loads", async ({ page, app }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.context().addCookies([{ name: "theme", value: "dark", url: app.url }]);
  await page.addInitScript(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const look = () => {
      if (document.body && document.styleSheets.length) seen.add(getComputedStyle(document.documentElement).backgroundColor);
      requestAnimationFrame(look);
    };
    look();
  });
  for (const path of ["/", "/p/1", "/about"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]), path).toEqual([DARK]);
  }
});

test("keyboard only", async ({ page }) => {
  await openPoll(page, 1);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeInViewport();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(option(page, "Loading")).toBeFocused();
  expect(await option(page, "Loading").evaluate((e) => getComputedStyle(e).outlineWidth)).toBe("3px");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(option(page, "Empty")).toContainText("208 votes");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(option(page, "Error")).toContainText("244 votes");
  await expect(option(page, "Error")).toBeFocused();

  await page.goto("/new", { waitUntil: "networkidle" });
  await page.getByLabel("Question").focus();
  await page.keyboard.type("Keys?");
  await page.keyboard.press("Tab");
  await page.keyboard.type("One");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Two");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/p\/6$/);
});

test("announcements: your vote at once, other votes at most every 10 seconds", async ({ page, app }) => {
  await openPoll(page, 1);
  const said = page.getByRole("main").getByRole("status");
  await expect(said).toHaveText("");
  await app.vote(1, 3);
  await app.vote(1, 3);
  await expect(option(page, "Error")).toContainText("245 votes");
  await expect(said).toHaveText("");
  await expect(said).toHaveText("Error leads with 36%. 686 votes.", { timeout: 12_000 });
  await option(page, "Loading").click();
  await expect(said).toHaveText("You voted for Loading.");
});

test("motion: bars use transform for 400 ms, and stop with reduced motion", async ({ page, app }) => {
  const load = page.addInitScript(() => {
    const runs: string[] = [];
    Object.assign(window, { runs });
    document.addEventListener("transitionrun", (e) => runs.push((e as TransitionEvent).propertyName), true);
  });
  await load;
  const runs = () => page.evaluate(() => (window as unknown as { runs: string[] }).runs);
  await openPoll(page, 5);
  await expect(option(page, "Morning")).toBeVisible();
  expect(await runs()).toEqual([]); // nothing moves on load
  await app.vote(5, 16);
  await expect(option(page, "Morning")).toHaveAttribute("data-lead");
  await expect.poll(runs).toContain("transform");
  expect(new Set(await runs())).toEqual(new Set(["transform", "background-color"]));
  const time = () => page.locator(".board-fill").first().evaluate((e) => getComputedStyle(e).transitionDuration.split(", ")[0]);
  expect(await time()).toBe("0.4s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await time()).toBe("0.001s");
});

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`layout at ${width}px: no sideways scroll, targets at least 48px high`, async ({ page, app }) => {
    const long = "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft".slice(0, 60);
    expect((await app.post("/api/polls", { question: long + long + "?", options: [long, "B", "C", "D", "E", "F"] })).status).toBe(201);
    await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
    for (const path of ["/", "/p/1", "/p/3", "/p/4", "/p/6", "/new", "/about", "/missing"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      if (path === "/new") {
        await page.getByRole("button", { name: "Add option" }).click();
        await page.getByRole("button", { name: "Create poll" }).click();
      }
      const report = await page.evaluate(() => ({
        extra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        small: [...document.querySelectorAll<HTMLElement>("a, button, input")]
          .filter((e) => e.offsetParent && !e.classList.contains("sr-only") && e.getBoundingClientRect().height < 47.5)
          .map((e) => e.innerText),
      }));
      expect(report, path).toEqual({ extra: 0, small: [] });
    }
  });
}
