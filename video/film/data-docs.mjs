// The pages of documentation the film shows. `find` is the passage that the marker pen goes over. With `pen`, it goes over the whole box from that many points on.
const BLOOD = "https://github.com/anomalyco/blood", plain = ".js-notice{display:none}";
export const DOCS = {
  "gh-blood": { url: BLOOD },
  "gh-release": { url: `${BLOOD}/releases/tag/v0.0.19`, find: "0.0.19 is its first public pre-alpha release" },
  "gh-stars": { url: BLOOD, find: " stars", pen: 24 },
  "gh-about": { url: BLOOD, find: "A stupidly fast language for building anything." },
  "blood-readme": { url: `${BLOOD}#readme`, find: "Blood is early pre-alpha and will change a lot" },
  "blood-early": { url: `${BLOOD}#readme`, find: "Blood is early pre-alpha and will change a lot, with no backward compatibility before 1.0." },
  "bench-blood": { url: "https://github.com/anomalyco/blood-benchmarks#readme", find: "compile-scale (leaf body edit dev build) — 0.08×" },
  "web-readme": { url: "https://github.com/anomalyco/blood-web#readme", find: "do not rely on it" },
  "mdn-wasm": { url: "https://developer.mozilla.org/en-US/docs/WebAssembly", css: plain, find: "allowing high-performance code to run directly in the browser" },
  "mdn-sse": { url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events", find: "a server to send new data to a web page at any time" },
  "next-standalone": { url: "https://nextjs.org/docs/app/api-reference/config/next-config-js/output", find: "automatically create a standalone folder that copies only the necessary files" },
  "next-connection": { url: "https://nextjs.org/docs/app/api-reference/functions/connection", find: "rendering should wait for an incoming user request before continuing" },
  "next-use-client": { url: "https://nextjs.org/docs/app/api-reference/directives/use-client", find: "declares an entry point for the components to be rendered on the client side" },
  "next-server": { url: "https://nextjs.org/docs/app/getting-started/server-and-client-components", find: "Reduce the amount of JavaScript sent to the browser" },
  "sqlite-immediate": { url: "https://www.sqlite.org/lang_transaction.html", find: "IMMEDIATE causes the database connection to start a new write immediately" },
};
