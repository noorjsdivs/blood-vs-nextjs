// The stage's own page. Not part of either store.
const find = (q) => document.querySelector(q);
const status = find("#status"), said = find("#said"), form = find("#send"), sendButton = find("#send button"), slowButton = find("#slow");
const frames = [...document.querySelectorAll("iframe")];
const SHOW = { live: (n) => n.toFixed(1), delay: (n) => n.toFixed(0), memory: (n) => n.toFixed(0), oversold: String };
let busy = false;

// ---- Readings ----
const live = new EventSource("/live");
live.onmessage = ({ data }) => {
  const state = JSON.parse(data);
  for (const [store, values] of Object.entries(state.stores))
    for (const [name, value] of Object.entries(values))
      find(`[data-store=${store}] [data-value=${name}]`).textContent = value === null ? "" : SHOW[name](value);
  status.textContent = state.status;
  // Progress changes many times a second. Screen readers hear only the end.
  if (!state.busy) said.textContent = state.status;
  setBusy(state.busy);
};
live.onerror = () => (status.textContent = "The stage stopped. Start it again in the terminal.");

// aria-disabled, so the button keeps the keyboard focus while the crowd shops.
function setBusy(now) {
  busy = now;
  for (const b of [sendButton, slowButton]) b.setAttribute("aria-disabled", String(now));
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

// ---- Buttons ----
const press = async (path) => {
  const answer = await fetch(path, { method: "POST" });
  if (!answer.ok && answer.status !== 409) status.textContent = "That didn't work. Look in the terminal.";
  return answer;
};
form.addEventListener("change", () => {
  const n = Number(new FormData(form).get("shoppers"));
  sendButton.textContent = `Send in ${n.toLocaleString("en-US")} shoppers`;
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (busy) return;
  setBusy(true);
  goHome();
  void press(`/send/${new FormData(form).get("shoppers")}`);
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
form.reset();
