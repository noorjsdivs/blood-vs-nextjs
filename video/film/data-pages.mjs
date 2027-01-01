// The public pages that the intro moves over with a camera. `boxes` are places in them:
//   find  the words · pen  the words that the marker goes over (else `find`) · within  the element around them that is the card
//   sel   an element instead of words · rect  a place by hand · pad  room around it · card  photographed close, to be lifted to the middle
const BLOOD = "https://github.com/anomalyco/blood";
export const PAGES = {
  repo: {
    url: BLOOD, high: 4700,
    boxes: {
      star: { rect: [1212, 187, 117, 30], card: 9 },
      twelve: { rect: [346, 263, 80, 30], card: 9 },
      about: { rect: [1040, 250, 300, 104], card: 6 },
      builds: { find: "It compiles to native code and WebAssembly.", within: "p", pad: 8, card: true },
      needs: { find: "needs { std.sys.Fs }", within: "pre", card: true },
      memory: { find: "no garbage collector", within: "li", pad: 4, card: true },
      early: { find: "will change a lot", within: ".markdown-alert,blockquote", pad: 2, card: true },
    },
  },
  home: { url: "https://blood-lang.org", high: 3400, dark: true, wait: 3000, boxes: { anything: { find: "language for building anything", nth: 1 }, native: { find: "build native apps in Blood" } } },
  tags: { url: `${BLOOD}/tags`, high: 1400 },
  apps: { url: `${BLOOD}/tree/dev/apps`, high: 1500 },
  gateway: { url: `${BLOOD}/tree/dev/examples/llm-gateway`, high: 1500 },
  opencode: { url: "https://opencode.ai", high: 1400, boxes: { title: { find: "The open source coding agent", card: true } } },
  bloodshot: { url: "https://github.com/anomalyco/bloodshot", high: 2400, boxes: { logo: { find: "A code-first film studio written in", nth: 1 } } },
  browser: { url: "https://bloodbrowser.context.dev", high: 1800, boxes: { title: { find: "from scratch", within: "h1" } } },
  interview: { url: "https://news.sulat.com/2026/12/24/kit-langton-blood-interview/", high: 1900, boxes: { title: { find: "Seven takeaways", within: "h1" }, creator: { find: "Kit Langton created Blood", within: "p", pad: 18 } } },
  rewritten: { url: "https://news.sulat.com/2026/12/24/kit-langton-blood-interview/", from: 14000, high: 1500, boxes: { row: { find: "been rewritten in Blood", within: "tr", pad: 0, card: true } } },
  lifetimes: { url: "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html", high: 1800, boxes: { hard: { find: "this is going to feel unfamiliar", within: "p", pad: 8, card: true } } },
  rust: { url: "https://www.rust-lang.org", high: 1900, boxes: { safe: { find: "guarantee memory-safety", within: "p", pad: 8, card: true } } },
  crates: { url: "https://crates.io", high: 1200, boxes: { count: { rect: [892, 510, 284, 104], card: 5 } } },
  bench: { url: "https://github.com/anomalyco/blood-benchmarks", from: 7000, high: 1500, boxes: { row: { find: "body_edit_leaf_build_dev", pen: ["12.8× slower"], within: "table", card: true } } },
  nextjs: { url: "https://nextjs.org", high: 1400, boxes: { title: { find: "The React Framework", within: "h1" } } },
  next2016: { url: "https://vercel.com/blog/next", high: 1600, boxes: { date: { find: "25 Oct 2016", pad: 8, card: 8 } } },
  bloodweb: { url: "https://github.com/anomalyco/blood-web", high: 2200, boxes: { what: { find: "A web framework for Blood", within: "p", pad: 8, card: true } } },
  guide: { guide: true, url: "video/build.md", high: 7000 },
};
