// Time from a click in one window until the new number is on the page in another window.
import { chromium, openPoll, option } from "../tests/app.ts";
import { alternate, median, save, withApp } from "./lib.ts";

const browser = await chromium.launch({ channel: "chrome" });
const rows = await alternate((stack) =>
  withApp(stack, async (app) => {
    const [a, b] = await Promise.all([1, 2].map(async () => (await browser.newContext({ baseURL: app.url })).newPage()));
    await openPoll(a!, 1);
    await openPoll(b!, 1);
    await a!.evaluate(() => {
      addEventListener("click", () => Object.assign(window, { at: performance.timeOrigin + performance.now() }), true);
    });
    const times: number[] = [];
    for (let i = 0; i < 11; i++) {
      const seen = b!.evaluate(
        () => new Promise<number>((done) => {
          const o = new MutationObserver(() => { o.disconnect(); done(performance.timeOrigin + performance.now()); });
          o.observe(document.querySelector("main ul")!, { subtree: true, childList: true, characterData: true, attributes: true });
        }),
      );
      await b!.waitForTimeout(50);
      await option(a!, i % 2 ? "Loading" : "Empty").click();
      const end = await seen;
      if (i) times.push(end - (await a!.evaluate(() => (window as unknown as { at: number }).at))); // the first vote is a warm-up
      await a!.waitForTimeout(50);
    }
    await a!.context().close();
    await b!.context().close();
    return { medianMs: median(times), votesMs: times };
  }),
);
await browser.close();
save("latency", "Click in window A until the results change in window B, in ms. 10 votes per run.", rows);
