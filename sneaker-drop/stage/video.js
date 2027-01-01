// Moves through the scenes: every press shows the next step, and then the next picture. The notes window can press too.
const all = (q, from = document) => [...from.querySelectorAll(q)];
const shots = all("[data-shot]"), frames = Object.fromEntries(["stage", "shop", "noscript"].map((n) => [n, document.getElementById(`frame-${n}`)]));
const steps = (i) => all("[data-step]", shots[i]);
const channel = new BroadcastChannel("video");
let shot = 0, step = 0;

// A reload stays where you were.
const from = /^#(\d+)\.(\d+)$/.exec(location.hash);
if (from && shots[from[1]]) { shot = Number(from[1]); step = Math.min(Number(from[2]), steps(shot).length); }

function tell() {
  channel.postMessage({ type: "at", scene: Number(shots[shot].dataset.scene), step, steps: steps(shot).length, shot, shots: shots.length });
}
function show() {
  shots.forEach((s, i) => (s.hidden = i !== shot || "frame" in s.dataset));
  steps(shot).forEach((e, i) => e.toggleAttribute("data-on", i < step));
  const now = shots[shot].dataset.frame;
  for (const [name, box] of Object.entries(frames)) {
    box.hidden = name !== now;
    const frame = box.querySelector("iframe");
    if (name === now && !frame.src) frame.src = frame.dataset.src;
  }
  if (now === "stage") setStage();
  history.replaceState(null, "", `#${shot}.${step}`);
  tell();
}

// ---- The stage in its frame ----
const stage = frames.stage.querySelector("iframe");
const setStage = () => shots[shot].dataset.view && stage.contentWindow.setView?.(JSON.parse(shots[shot].dataset.view));
stage.addEventListener("load", () => {
  if (!stage.src) return;
  setStage();
  stage.contentWindow.addEventListener("keydown", (e) => {
    // The stage uses these keys for its own buttons.
    if (e.target.matches("input") || [" ", "Enter"].includes(e.key) || /^\d$/.test(e.key)) return;
    onKey(e);
  });
});
/** A full shelf, and every store back on its product page. */
async function restock() {
  const button = stage.contentDocument?.querySelector("#restock");
  if (stage.src && button) button.click();
  else await fetch("/restock", { method: "POST" });
  for (const name of ["shop", "noscript"]) { const frame = frames[name].querySelector("iframe"); if (frame.src) frame.src = frame.dataset.src; }
}

// ---- Moving ----
function goTo(next, { end = false } = {}) {
  if (next < 0 || next >= shots.length) return;
  const forward = next > shot;
  shot = next;
  step = end ? steps(shot).length : 0;
  show();
  if (forward && "restock" in shots[shot].dataset) void restock();
  window.focus();
}
const press = {
  next: () => (step < steps(shot).length ? (step++, show()) : goTo(shot + 1)),
  back: () => (step > 0 ? (step--, show()) : goTo(shot - 1, { end: true })),
};
const scene = (n) => goTo(shots.findIndex((s) => Number(s.dataset.scene) === n));
function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const way = { ArrowRight: "next", PageDown: "next", " ": "next", ArrowLeft: "back", PageUp: "back" }[e.key];
  if (way) press[way]();
  else if (/^\d$/.test(e.key)) scene(Number(e.key) || 10);
  else if (e.key === "f") void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  else return;
  e.preventDefault();
}
addEventListener("keydown", onKey);
channel.onmessage = ({ data }) => {
  if (data.type === "hello") tell();
  if (data.type === "press") press[data.way]();
  if (data.type === "scene") scene(data.scene);
};
show();
if (shot === 0) void fetch("/restock", { method: "POST" });
