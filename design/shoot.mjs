// Screenshots and layout checks for the preview. No dependencies: Node + installed Chrome.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
const dist = new URL("./dist/", import.meta.url), shots = new URL("./screenshots/", import.meta.url);
mkdirSync(shots, { recursive: true });
const mime = { ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer((q, r) => {
  try { const p = q.url.split("?")[0]; r.setHeader("content-type", mime[extname(p)] ?? "text/plain"); r.end(readFileSync(new URL("." + p, dist))); }
  catch { r.statusCode = 404; r.end(); }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.on("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;
const profile = mkdtempSync(join(tmpdir(), "livevote-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((r) => { let s = ""; chrome.stderr.on("data", (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) r(m[0]); }); });
const ws = new WebSocket(wsUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map(); const loads = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else if (m.method === "Page.loadEventFired") loads.get(m.sessionId)?.(); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const CHECK = `(async()=>{await document.fonts.ready;
 const w=document.documentElement.clientWidth; const over=document.documentElement.scrollWidth>w;
 const small=[...document.querySelectorAll('a,button')].filter(e=>e.offsetParent&&!e.classList.contains('sr-only')&&(e.getBoundingClientRect().height<47.5)).map(e=>e.innerText);
 const out=[...document.querySelectorAll('.board-figure')].filter(e=>e.getBoundingClientRect().right>e.parentElement.getBoundingClientRect().right+0.5).map(e=>e.innerText);
 const figs=[...document.querySelectorAll('.board-figure')]; const tiny=figs.filter(e=>{const b=e.getBoundingClientRect();return parseFloat(getComputedStyle(e).fontSize)<32||b.width<20}).length+(figs.length?0:1);
 return {over,small,out,tiny,height:document.documentElement.scrollHeight,fonts:[...document.fonts].filter(f=>f.status==='loaded').length}})()`;
const sizes = { 360: 740, 390: 844, 768: 1024, 1024: 768, 1440: 900, 1920: 1080, 960: 1000 };
const saveList = new Set((process.argv[2] ?? "").split(",").filter(Boolean));
const pages = readdirSync(dist).filter((f) => f.endsWith(".html")).map((f) => f.replace(".html", ""));
const jobs = pages.flatMap((p) => Object.entries(sizes).map(([w, h]) => ({ p, w: +w, h })));
let bad = 0, n = 0;
async function worker() {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  for (let j; (j = jobs.shift()); ) {
    await send("Emulation.setDeviceMetricsOverride", { width: j.w, height: j.h, deviceScaleFactor: j.w < 768 ? 2 : 1, mobile: false }, sessionId);
    const loaded = new Promise((r) => loads.set(sessionId, r));
    await send("Page.navigate", { url: `${base}/${j.p}.html` }, sessionId); await loaded;
    const { result } = await send("Runtime.evaluate", { expression: CHECK, awaitPromise: true, returnByValue: true }, sessionId);
    const v = result.value; n++;
    if (v.over || v.small.length || v.out.length || v.tiny || v.fonts < 2) { bad++; console.log("PROBLEM", j.p, j.w, JSON.stringify(v)); }
    const name = `${j.p}-${j.w}`;
    if (saveList.has(name)) { const s = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false }, sessionId); writeFileSync(new URL(`${name}.png`, shots), Buffer.from(s.data, "base64")); }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));

// Theme: system setting and manual override, in all four combinations. Then the leader change.
{
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description); return r.result.value; };
  const open = async (p) => { const l = new Promise((r) => loads.set(sessionId, r)); await send("Page.navigate", { url: `${base}/${p}.html` }, sessionId); await l; };
  await send("Page.enable", {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
  const DARK = "rgb(11, 12, 10)", LIGHT = "rgb(244, 245, 240)";
  for (const os of ["dark", "light"]) for (const page of ["system", "dark", "light"]) {
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: os }] }, sessionId);
    await open(`live-${page}`);
    const got = await ev(`JSON.stringify([getComputedStyle(document.documentElement).backgroundColor, [...document.querySelectorAll("header form button")].filter(e=>getComputedStyle(e).display!=="none").map(e=>e.ariaLabel).join()])`);
    const isDark = (page === "system" ? os : page) === "dark";
    const want = JSON.stringify([isDark ? DARK : LIGHT, isDark ? "Use light theme" : "Use dark theme"]);
    if (got !== want) { bad++; console.log("PROBLEM theme", os, page, got); }
  }
  console.log("checked 6 theme combinations");
  await send("Emulation.setEmulatedMedia", { features: [] }, sessionId);
  await open("live-dark");
  const move = `(async()=>{const rows=[...document.querySelectorAll('.board-row')];const f=e=>new DOMMatrix(getComputedStyle(e.querySelector('.board-fill')).transform);
    const layout=()=>rows.map(e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].join()}).join('|');
    const a=layout(), from=f(rows[1]).a; rows[2].removeAttribute('data-lead'); rows[1].setAttribute('data-lead',''); rows[1].style.setProperty('--share','0.42');
    const t=performance.now(); await new Promise(r=>setTimeout(r,60)); const mid=f(rows[1]).a;
    await Promise.all(document.getAnimations().map(x=>x.finished)); return {from,mid,to:f(rows[1]).a,ms:Math.round(performance.now()-t),color:getComputedStyle(rows[1].querySelector('.board-fill')).backgroundColor,sameLayout:layout()===a}})()`;
  const m = await ev(move); console.log("leader change", JSON.stringify(m));
  if (!(m.mid > m.from && m.mid < m.to && m.sameLayout)) { bad++; console.log("PROBLEM motion"); }
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }, sessionId);
  await open("live-dark"); const q = await ev(move); console.log("reduced motion ", JSON.stringify(q)); if (q.mid !== q.to) { bad++; console.log("PROBLEM reduced motion"); }
}
console.log(`checked ${n} page sizes, ${bad} problems in total`);
process.exitCode = bad ? 1 : 0;
ws.close(); chrome.kill(); await new Promise((r) => chrome.on("exit", r)); server.close(); rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
