// Draws the thumbnails into this folder, drawn at 1920x1080 and saved at 1280x720 (the main one) or 1920x1080:  node video/youtube/thumbs.mjs [name ...]
// The numbers are measured: sneaker-drop/RESULTS.md, section 2 (9.5 and 200.9 MB with 1,000 connections).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "../../tests/node_modules/@playwright/test/index.mjs";
const HERE = import.meta.dirname, b64 = (p) => readFileSync(join(HERE, p)).toString("base64");
const disc = `data:image/png;base64,${b64("art/disc.png")}`, vein = `data:image/jpeg;base64,${b64("art/vein.jpg")}`;
const store = `data:image/jpeg;base64,${b64("art/store.jpg")}`;
const letters = `data:image/png;base64,${b64("art/letters.png")}`;
const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,${b64("../film/public/fonts/archivo.woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:A;font-weight:900;line-height:.84;letter-spacing:-.045em}
body>*{position:absolute}.red{color:#e00613}i{font-style:normal}`;
const drop = (w, fill = "url(#g)") => `<svg width="${w}" viewBox="0 0 100 140"><defs><radialGradient id="g" cx=".36" cy=".62" r=".75"><stop offset="0" stop-color="#ff3b3b"/><stop offset=".5" stop-color="#d90512"/><stop offset="1" stop-color="#7c0008"/></radialGradient></defs><path d="M50 2C60 30 96 62 96 92a46 46 0 0 1-92 0C4 62 40 30 50 2z" fill="${fill}"/><path d="M22 88c0-12 7-24 15-33-3 14-7 22-6 36 1 9-9 7-9-3z" fill="#fff" opacity=".75"/></svg>`;
/** Cracked glass: rays from a point, broken a little on the way, joined by rings. The same seed gives the same picture. */
const phone = (w, style) => `<div style="${style};width:${w}px;height:${Math.round(w * 2.05)}px;background:#0a0a0a;border-radius:${Math.round(w * 0.13)}px;padding:${Math.round(w * 0.035)}px;box-shadow:0 30px 60px #0007,0 0 0 3px #fff6"><div style="width:100%;height:100%;border-radius:${Math.round(w * 0.1)}px;background:url(${store}) top/cover"></div></div>`;
const designs = {
  "thumbnail": `<style>body{background:#fff}</style>
    <img src="${letters}" style="width:1640px;height:700px;left:20px;top:6px;filter:drop-shadow(0 18px 22px #0004)">
    <div style="left:586px;top:528px;width:50px;height:40px;background:#fff;border-radius:50%;filter:blur(5px)"></div>
    <div style="left:46px;top:722px;font-size:188px;color:#0a0a0a">21× LESS</div>
    <div style="left:46px;top:882px;font-size:188px;color:#0a0a0a">RAM</div>
    <img src="${disc}" style="width:470px;left:972px;top:620px;filter:drop-shadow(0 20px 26px #0005)">
    ${phone(400, "left:1470px;top:360px;transform:rotate(7deg)")}`,
  "thumbnail-a": `<style>body{background:#fff}</style>
    <img src="${disc}" style="width:800px;right:-110px;top:-60px;filter:drop-shadow(0 26px 34px #0006)">
    <img src="${letters}" style="width:1220px;height:640px;left:34px;top:24px;filter:drop-shadow(0 18px 22px #0004)">
    <div style="left:50px;top:672px;width:85px;height:170px;background:#e00613;border-radius:14px"></div>
    <div class="red" style="left:160px;top:666px;font-size:214px;-webkit-text-stroke:18px #fff;paint-order:stroke fill">9.5 MB</div>
    <div style="left:50px;top:866px;width:1800px;height:180px;background:#0a0a0a;border-radius:14px"></div>
    <div style="left:84px;top:870px;font-size:200px;color:#fff">201 MB RAM</div>`,
  "thumbnail-b": `<style>body{background:#fff}</style>
    <img src="${disc}" style="width:800px;right:-110px;top:-60px;filter:drop-shadow(0 26px 34px #0006)">
    <img src="${letters}" style="width:1220px;height:640px;left:34px;top:24px;filter:drop-shadow(0 18px 22px #0004)">
    <div style="left:50px;top:672px;width:85px;height:170px;background:#e00613;border-radius:14px"></div>
    <div class="red" style="left:160px;top:666px;font-size:214px;-webkit-text-stroke:18px #fff;paint-order:stroke fill">9.5 MB</div>
    <div style="left:50px;top:866px;width:1800px;height:180px;background:#0a0a0a;border-radius:14px"></div>
    <div style="left:84px;top:870px;font-size:200px;color:#fff">201 MB RAM</div>
    ${phone(330, "right:64px;top:572px;transform:rotate(7deg)")}`,
  "thumbnail-c": `<style>body{background:#000 url(${vein}) center/cover}body:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#000c 0,#0009 45%,#0000 80%)}</style>
    <img src="${disc}" style="width:1150px;right:-120px;top:-30px;filter:drop-shadow(0 0 70px #ff2a1a) drop-shadow(0 0 6px #fff8)">
    <div style="left:56px;top:90px;font-size:440px;color:#fff">21×</div>
    <div style="left:64px;top:508px;font-size:292px;color:#fff">LESS<br>RAM</div>`,
};
const asked = process.argv.slice(2), names = asked.length ? asked : Object.keys(designs);
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(names.map(async (n) => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(`<!doctype html><meta charset=utf-8><style>${css}</style><body>${designs[n]}`);
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
  // The main one is saved in YouTube's own size, made a little sharper, because it is mostly seen small.
  if (n === "thumbnail") {
    const png = await page.screenshot({ type: "png" });
    execFileSync("python3", ["-c", "import sys,io;from PIL import Image,ImageFilter as F;Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB').resize((1280,720),Image.LANCZOS).filter(F.UnsharpMask(1.2,70,2)).save(sys.argv[1],quality=95)", join(HERE, `${n}.jpg`)], { input: png });
  } else await page.screenshot({ path: join(HERE, `${n}.jpg`), type: "jpeg", quality: 92 });
}));
await browser.close();
