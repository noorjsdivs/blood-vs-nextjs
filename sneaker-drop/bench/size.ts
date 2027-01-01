// What the browser downloads on a first visit, by type. Body bytes as sent, after compression.
// The stores don't compress in the same way, so the code is also compressed here both ways (gzip 6 and Brotli 11).
import { brotliCompressSync, gzipSync } from "node:zlib";
import { chromium } from "../tests/app.ts";
import { measure, PAGES, withApp } from "./lib.ts";

const browser = await chromium.launch({ channel: "chrome" });
const kind = (url: string, mime: string) => (["javascript", "wasm", "css", "html", "font", "svg"] as const).find((k) => mime.includes(k)) ?? (url.includes(".woff2") ? "font" : "other");

await measure("size", "Bytes sent for a first visit, by type, compressed. The live stream is not counted.", (stack) =>
  withApp(stack, async (app) => {
    const pages: Record<string, object> = {};
    for (const path of PAGES) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      const files = new Map<string, { url: string; kind: string; encoding: string; head: number; sent: number }>();
      cdp.on("Network.responseReceived", ({ requestId, response }) => {
        if (response.mimeType === "text/event-stream" || response.url.endsWith("/favicon.ico")) return;
        const encoding = Object.entries(response.headers).find(([k]) => k.toLowerCase() === "content-encoding")?.[1] ?? "none";
        files.set(requestId, { url: response.url.replace(app.url, ""), kind: kind(response.url, response.mimeType), encoding, head: response.encodedDataLength, sent: 0 });
      });
      cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => { const f = files.get(requestId); if (f) f.sent = encodedDataLength - f.head; });
      await page.goto(app.url + path, { waitUntil: "load" });
      await page.waitForTimeout(700); // work the page starts after loading, such as Next.js fetching linked pages early
      const list = [...files.values()].map(({ head, ...f }) => f);
      const sum: Record<string, number> = { javascript: 0, wasm: 0, css: 0, html: 0, font: 0, svg: 0, other: 0 };
      for (const f of list) sum[f.kind]! += f.sent;
      const same = { gzip: 0, brotli: 0 };
      for (const f of list.filter((f) => f.kind === "javascript" || f.kind === "wasm")) {
        const body = Buffer.from(await (await fetch(app.url + f.url)).arrayBuffer());
        same.gzip += gzipSync(body, { level: 6 }).length;
        same.brotli += brotliCompressSync(body).length;
      }
      pages[path] = { ...sum, same, total: list.reduce((n, f) => n + f.sent, 0), files: list };
      await context.close();
    }
    return { pages };
  }),
  { wait: false }, // Bytes don't depend on how busy the Mac is
);
await browser.close();
