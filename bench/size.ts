// What the browser downloads on a first visit, by type. Body bytes as sent, after compression.
// Blood sends Brotli and Next.js sends gzip. So the same files are also compressed here in both ways
// (gzip 6 and Brotli 11), to compare the code itself. Neither app has an icon, so /favicon.ico is left out.
import { brotliCompressSync, gzipSync } from "node:zlib";
import { chromium } from "../tests/app.ts";
import { alternate, save, withApp } from "./lib.ts";

const browser = await chromium.launch({ channel: "chrome" });
const PAGES = ["/about", "/p/1", "/", "/new"];

const kind = (url: string, mime: string) => {
  if (mime.includes("javascript")) return "js";
  if (mime.includes("wasm")) return "wasm";
  if (mime.includes("css")) return "css";
  if (mime.includes("html")) return "html";
  if (mime.includes("font") || url.includes(".woff2")) return "font";
  return "other";
};

const rows = await alternate((stack) =>
  withApp(stack, async (app) => {
    const pages: Record<string, unknown> = {};
    for (const path of PAGES) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      const files = new Map<string, { url: string; kind: string; encoding: string; head: number; sent: number; full: number }>();
      cdp.on("Network.responseReceived", ({ requestId, response }) => {
        if (response.mimeType === "text/event-stream" || response.url.endsWith("/favicon.ico")) return;
        const encoding = Object.entries(response.headers).find(([k]) => k.toLowerCase() === "content-encoding")?.[1] ?? "none";
        files.set(requestId, { url: response.url.replace(app.url, ""), kind: kind(response.url, response.mimeType), encoding, head: response.encodedDataLength, sent: 0, full: 0 });
      });
      cdp.on("Network.dataReceived", ({ requestId, dataLength }) => { const f = files.get(requestId); if (f) f.full += dataLength; });
      cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => { const f = files.get(requestId); if (f) f.sent = encodedDataLength - f.head; });
      await page.goto(app.url + path, { waitUntil: "load" });
      await page.waitForTimeout(700); // work the page starts after loading, such as Next.js prefetching links
      const list = [...files.values()].map(({ head, ...f }) => f);
      const sum: Record<string, number> = { js: 0, wasm: 0, css: 0, html: 0, font: 0, other: 0 };
      for (const f of list) sum[f.kind]! += f.sent;
      const scripts = await page.evaluate(() => {
        const all = [...document.scripts];
        return { tags: all.length, inlineBytes: all.filter((s) => !s.src).reduce((n, s) => n + s.text.length, 0) };
      });
      const same = { gzip: 0, brotli: 0 };
      for (const f of list.filter((f) => f.kind === "js" || f.kind === "wasm")) {
        const body = Buffer.from(await (await fetch(app.url + f.url)).arrayBuffer());
        same.gzip += gzipSync(body, { level: 6 }).length;
        same.brotli += brotliCompressSync(body).length;
      }
      pages[path] = { sameCompression: same, ...sum, total: list.reduce((n, f) => n + f.sent, 0), scriptTags: scripts.tags, inlineScriptBytes: scripts.inlineBytes, files: list };
      await context.close();
    }
    return { pages };
  }),
);
await browser.close();
save("size", "Bytes sent for a first visit, by type, compressed. Live stream not counted.", rows);
