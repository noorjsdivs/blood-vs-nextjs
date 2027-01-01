// The order of the video, as data. Each part is one folder in video/parts, with its own audio.md and audio.mp3.
// `step` is the build step of video/tools/steps.ts that the part covers.
export type Part = { slug: string; title: string; module: string; step?: string };

const INTRO = "The intro", BLOOD = "We build it in Blood", NEXT = "We build it in Next.js", WHY = "What we measured, and why";
export const PARTS: Part[] = [
  { slug: "intro", title: "Intro", module: INTRO },
  { slug: "an-empty-folder", title: "The tools and an empty folder", module: BLOOD, step: "start" },
  { slug: "blood-packages", title: "Packages, and who may do what", module: BLOOD, step: "b-packages" },
  { slug: "blood-home", title: "Blood, the home page", module: BLOOD, step: "b-home" },
  { slug: "blood-wall", title: "Blood, the wall", module: BLOOD, step: "b-wall" },
  { slug: "blood-selling", title: "Blood, selling a pair", module: BLOOD, step: "b-buy" },
  { slug: "blood-live", title: "Blood, live in every window", module: BLOOD, step: "b-live" },
  { slug: "blood-last-pages", title: "Blood, the pages that never change", module: BLOOD, step: "b-rest" },
  { slug: "blood-hot-reload", title: "Blood, hot reload, by hand", module: BLOOD, step: "b-reload" },
  { slug: "next-project", title: "Next.js, the project", module: NEXT, step: "n-project" },
  { slug: "next-home", title: "Next.js, the home page", module: NEXT, step: "n-home" },
  { slug: "next-wall", title: "Next.js, the wall", module: NEXT, step: "n-wall" },
  { slug: "next-selling", title: "Next.js, selling a pair", module: NEXT, step: "n-buy" },
  { slug: "next-live", title: "Next.js, live in every window", module: NEXT, step: "n-live" },
  { slug: "next-last-pages", title: "Next.js, the pages that never change", module: NEXT, step: "n-rest" },
  { slug: "really-the-same", title: "Are they really the same?", module: WHY },
  { slug: "side-by-side", title: "The same job, side by side", module: WHY },
  { slug: "downloads", title: "What the browser downloads", module: WHY },
  { slug: "slow-connection", title: "The same page on a slow connection", module: WHY },
  { slug: "the-rush", title: "The rush, with the names", module: WHY },
  { slug: "a-day-of-work", title: "A day of working with it", module: WHY },
  { slug: "what-went-wrong", title: "What went wrong", module: WHY },
  { slug: "should-you-switch", title: "So, should you switch?", module: WHY },
];
