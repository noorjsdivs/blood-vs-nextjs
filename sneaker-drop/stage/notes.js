// The notes follow the video window, and their buttons move it.
const all = (q) => [...document.querySelectorAll(q)];
const find = (q) => document.querySelector(q);
const channel = new BroadcastChannel("video");
channel.onmessage = ({ data }) => {
  if (data.type !== "at") return;
  find("#lost").hidden = true;
  for (const a of all("article")) a.hidden = Number(a.dataset.scene) !== data.scene;
  for (const b of all("[data-go]")) Number(b.dataset.go) === data.scene ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current");
  find("#steps").textContent = `Picture ${data.shot + 1} of ${data.shots}${data.steps ? `, step ${data.step} of ${data.steps}` : ""}`;
};
const press = (way) => channel.postMessage({ type: "press", way });
find("#next").addEventListener("click", () => press("next"));
find("#back").addEventListener("click", () => press("back"));
for (const b of all("[data-go]")) b.addEventListener("click", () => channel.postMessage({ type: "scene", scene: Number(b.dataset.go) }));
addEventListener("keydown", (e) => {
  const way = { ArrowRight: "next", PageDown: "next", ArrowLeft: "back", PageUp: "back" }[e.key];
  if (!way) return;
  e.preventDefault();
  press(way);
});

// ---- The clock, to compare with the planned times ----
let started = 0;
find("#start").addEventListener("click", () => {
  started = started ? 0 : Date.now();
  find("#start").textContent = started ? "Stop the clock" : "Start the clock";
  tick();
});
function tick() {
  const s = started ? Math.floor((Date.now() - started) / 1000) : 0;
  find("#clock").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
setInterval(() => started && tick(), 250);
channel.postMessage({ type: "hello" });
