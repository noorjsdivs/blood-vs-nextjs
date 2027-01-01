// The stage's own page. Not part of either store.
const find = (q) => document.querySelector(q);
const all = (q) => [...document.querySelectorAll(q)];
const status = find("#status"), said = find("#said"), form = find("#send"), sendButton = find("#send button"), slowButton = find("#slow"), pairsButton = find("#pairs");
const frames = all("iframe");
const SHOW = { live: (n) => n.toFixed(1), delay: (n) => n.toFixed(0), memory: (n) => n.toFixed(0), twice: String };
let busy = false, crowd = 0, stage;

// ---- Names ----
// For the opening of the video: nothing on the page says which store is which.
const NAMES = { blood: ["Blood", "Store A"], next: ["Next.js", "Store B"] };
const wish = new URLSearchParams(location.search);
let view = { names: wish.get("names") !== "hidden", readings: wish.get("readings") ?? (wish.get("names") === "hidden" ? "none" : "all") };
let words = "";
const say = (text) => (view.names ? text : Object.values(NAMES).reduce((t, [name, secret]) => t.replaceAll(name, secret), text));
/** names: shown or not. readings: "all", "none", or the name of the only row to show. */
function setView(next) {
  view = { ...view, ...next };
  for (const e of all("[data-name]")) e.textContent = NAMES[e.dataset.name][view.names ? 0 : 1];
  for (const e of all("[data-made]")) e.hidden = !view.names;
  frames.forEach((f) => (f.title = `${NAMES[f.name][view.names ? 0 : 1]}, the store`));
  find("#names").textContent = view.names ? "Hide names" : "Show names";
  find("#readings").hidden = view.readings === "none";
  find("#question").hidden = view.readings !== "none";
  for (const row of all("[data-reading]")) row.hidden = view.readings !== "all" && view.readings !== row.dataset.reading;
  status.textContent = say(words);
  // An explanation would give the answer away.
  find("#explain").close();
  find("#explain-open").hidden = !view.names;
  for (const b of all("th [data-topic]")) b.disabled = !view.names;
}
// The video walkthrough shows this page in a frame and sets what the scene needs.
window.setView = setView;
setView({});
find("#names").addEventListener("click", () => setView(view.names ? { names: false, readings: "none" } : { names: true, readings: "all" }));

// ---- Readings ----
const live = new EventSource("/live");
live.onmessage = ({ data }) => {
  const state = JSON.parse(data);
  if ((stage ??= state.stage) !== state.stage) return location.reload();
  for (const row of all("[data-reading]")) {
    const name = row.dataset.reading, values = Object.values(state.stores).map((s) => s[name]), top = Math.max(...values);
    Object.keys(state.stores).forEach((store, i) => {
      const cell = row.querySelector(`[data-store=${store}]`);
      cell.querySelector("[data-value]").textContent = values[i] === null ? "" : SHOW[name](values[i]);
      cell.querySelector(".reading-bar")?.style.setProperty("--share", top > 0 ? (values[i] ?? 0) / top : 0);
    });
  }
  const now = all("[data-step]").findIndex((e) => e.dataset.step === state.step);
  all("[data-step]").forEach((e, i) => {
    e.dataset.state = i < now || (i === now && ["full", "over"].includes(state.step)) ? "done" : i === now ? "now" : "next";
    e.style.setProperty("--done", i === now ? state.done : 0);
  });
  crowd = state.step === "full" ? 0 : state.shoppers;
  showCrowd();
  words = state.status;
  status.textContent = say(words);
  // Progress changes many times a second. Screen readers hear only the end.
  if (!state.busy) said.textContent = say(words);
  setBusy(state.busy);
};
live.onerror = () => (status.textContent = "The stage stopped. Start it again in the terminal.");

/** The crowd in the stores, or the one you have picked. */
const picked = () => Number(new FormData(form).get("shoppers"));
const showCrowd = () => (find("[data-crowd]").textContent = (crowd || picked()).toLocaleString("en-US"));

// aria-disabled, so the button keeps the keyboard focus while the crowd shops.
function setBusy(now) {
  busy = now;
  for (const b of [sendButton, slowButton, pairsButton]) b.setAttribute("aria-disabled", String(now));
}

// ---- The stores ----
/** Shows both drop pages again, if a store is on another page or on the slow connection. */
const home = frames.map((f) => f.src);
const loads = frames.map(() => 0);
frames.forEach((f, i) => f.addEventListener("load", () => loads[i]++));
function goHome() {
  frames.forEach((f, i) => { if (f.src !== home[i] || loads[i] > 1) open(i, home[i]); });
}
function open(i, url) {
  loads[i] = 0;
  frames[i].src = url;
}

const stores = find("#stores");
new ResizeObserver(() => stores.style.setProperty("--fit", Math.min(1, stores.clientWidth / 2 / 360))).observe(stores);

// ---- The window that explains ----
const explain = find("#explain");
function about(topic) {
  for (const s of all("[data-about]")) s.hidden = s.dataset.about !== topic;
  for (const b of all("#explain [data-topic]")) b.setAttribute("aria-pressed", String(b.dataset.topic === topic));
  if (!explain.open) explain.showModal();
}
for (const b of all("[data-topic]")) b.addEventListener("click", () => about(b.dataset.topic));
find("#explain-open").addEventListener("click", () => about("sale"));
// A click beside the window closes it.
explain.addEventListener("click", (e) => { if (e.target === explain) { const r = explain.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) explain.close(); } });

// ---- Buttons ----
const press = async (path) => {
  const answer = await fetch(path, { method: "POST" });
  if (!answer.ok && answer.status !== 409) status.textContent = "That didn't work. Look in the terminal.";
  return answer;
};
form.addEventListener("change", () => {
  sendButton.textContent = `Send in ${picked().toLocaleString("en-US")} shoppers`;
  showCrowd();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (busy) return;
  setBusy(true);
  goHome();
  void press(`/send/${picked()}`);
});
find("#restock").addEventListener("click", () => {
  setBusy(true);
  goHome();
  void press("/restock");
});
slowButton.addEventListener("click", async () => {
  if (busy) return;
  setBusy(true);
  const answer = await press("/slow");
  if (!answer.ok) return;
  const urls = await answer.json();
  frames.forEach((_, i) => open(i, urls[frames[i].name]));
});
// The proof after a rush: each store's list of all 100 pairs.
pairsButton.addEventListener("click", () => {
  if (!busy) frames.forEach((_, i) => open(i, `${home[i]}/record`));
});
form.reset();
