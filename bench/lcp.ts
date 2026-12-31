// First visit, phone-sized window, empty cache:
//   lcp:   Largest Contentful Paint
//   ready: the poll page's code has started (it opens the live connection), so taps work
import { chromium } from "../tests/app.ts";
import { alternate, save, withApp } from "./lib.ts";

// The same numbers Chrome DevTools uses for its presets.
const NETWORKS = {
  "no limit": null,
  "fast 4G": { latency: 165, downloadThroughput: (9e6 / 8) * 0.9, uploadThroughput: (1.5e6 / 8) * 0.9 },
  "slow 4G": { latency: 562.5, downloadThroughput: (1.6e6 / 8) * 0.9, uploadThroughput: (750e3 / 8) * 0.9 },
};

const browser = await chromium.launch({ channel: "chrome" });
const rows = await alternate((stack) =>
  withApp(stack, async (app) => {
    const lcp: Record<string, Record<string, number>> = {};
    const ready: Record<string, number> = {};
    for (const [name, limits] of Object.entries(NETWORKS)) {
      lcp[name] = {};
      for (const path of ["/about", "/p/1"]) {
        const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Network.enable");
        if (limits) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...limits });
        // Chrome's own clock for both moments: the page is requested, the live connection is requested
        let asked = 0;
        const live = new Promise<number>((done) =>
          cdp.on("Network.requestWillBeSent", (e) => {
            if (e.type === "Document") asked = e.timestamp;
            if (e.request.url.endsWith("/live")) done((e.timestamp - asked) * 1000);
          }),
        );
        await page.goto(app.url + path, { waitUntil: "load" });
        if (path === "/p/1") ready[name] = await live;
        await page.waitForTimeout(300);
        lcp[name]![path] = await page.evaluate(
          () => new Promise<number>((done) => new PerformanceObserver((list) => done(list.getEntries().at(-1)!.startTime)).observe({ type: "largest-contentful-paint", buffered: true })),
        );
        await context.close();
      }
    }
    return { lcp, ready };
  }),
);
await browser.close();
save("lcp", "Largest Contentful Paint, and time until the poll page reacts to taps, in ms.", rows);
