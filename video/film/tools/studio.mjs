// Opens the film in Chrome, ready to be photographed second by second. Follows video/opening/lessons/studio.mjs of the NoorPay project.
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { chromium } from "../../../tests/node_modules/@playwright/test/index.mjs";

const FILM = join(import.meta.dirname, "..");
const ours = createRequire(join(FILM, "package.json"));
const { build } = createRequire(ours.resolve("@remotion/bundler"))("esbuild");
const TYPES = { ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const HTML = '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#0b0c0a;overflow:hidden}*{-webkit-font-smoothing:antialiased}</style><body><script src="/page.js"></script>';

/** Only the chapters that are asked for, so that an unfinished one can't stop another. */
const only = (ids) => ({
  name: "only-these-chapters",
  setup(b) {
    b.onResolve({ filter: /^chapters$/ }, () => ({ path: "chapters", namespace: "film" }));
    b.onLoad({ filter: /.*/, namespace: "film" }, () => ({
      contents: `${ids.map((id) => `import { scenes as s${id} } from './${id}';`).join("")} export const chapters = { ${ids.map((id) => `'${id}': s${id}`).join(", ")} };`,
      resolveDir: join(FILM, "src/scenes"),
    }));
  },
});

/** `source:primes.py` is the text of a program in video/languages. */
const sources = { name: "sources", setup(b) { b.onResolve({ filter: /^source:/ }, (a) => ({ path: join(FILM, "../languages", a.path.slice(7)), namespace: "source" })); b.onLoad({ filter: /.*/, namespace: "source" }, (a) => ({ contents: readFileSync(a.path, "utf8"), loader: "text" })); } };

/** `part` is one chapter on its own. Without it, the whole film. */
export async function openStudio({ part = "", ids, browsers = 1 }) {
  const { outputFiles } = await build({
    entryPoints: [join(FILM, "src/page.tsx")], bundle: true, write: false, jsx: "automatic", format: "iife", minify: true, sourcemap: false,
    plugins: [only(ids), sources], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error",
  });
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    if (pathname === "/") return response.setHeader("content-type", "text/html").end(HTML);
    if (pathname === "/page.js") return response.setHeader("content-type", "text/javascript").end(outputFiles[0].text);
    const file = join(FILM, "public", normalize(decodeURIComponent(pathname)));
    if (!existsSync(file)) return response.writeHead(404).end();
    response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
    return createReadStream(file).pipe(response);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address();
  const open = await Promise.all(Array.from({ length: browsers }, () => chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--force-color-profile=srgb", "--hide-scrollbars"] })));
  let turn = 0;
  return {
    async page() {
      const page = await open[turn++ % open.length].newPage({ viewport: { width: 1920, height: 1080 } });
      const wrong = [];
      page.on("pageerror", (e) => wrong.push(e.message.split("\n")[0]));
      await page.goto(`http://127.0.0.1:${port}/?only=${part}`);
      const total = await page.evaluate(() => window.ready);
      const devtools = await page.context().newCDPSession(page);
      return {
        total, page,
        /** The picture of a second of the film, or null when it looks like the one before. */
        async shoot(seconds, always = false) {
          const isNew = await page.evaluate((at) => window.show(at), seconds).catch((e) => { throw new Error(`${seconds.toFixed(2)} s: ${wrong[0] ?? e.message.split("\n")[0]}`); });
          if (wrong.length) throw new Error(`${seconds.toFixed(2)} s: ${wrong[0]}`);
          if (!isNew && !always) return null;
          for (let left = 20; ; left--) try {
            return Buffer.from((await devtools.send("Page.captureScreenshot", { format: "jpeg", quality: 93, optimizeForSpeed: true })).data, "base64");
          } catch (e) { if (!left) throw e; await new Promise((r) => setTimeout(r, 500)); }
        },
        close: () => page.close(),
      };
    },
    async close() { await Promise.all(open.map((b) => b.close())); server.close(); },
  };
}
