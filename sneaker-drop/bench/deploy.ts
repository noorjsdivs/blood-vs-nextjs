// Size of the folder that goes to the server, from the builds that are there now. Node.js itself isn't included.
import { join } from "node:path";
import { HERE, save, sh } from "./lib.ts";

const kb = (path: string) => Number(sh("du", ["-skA", join(HERE, path)]).split(/\s/)[0]);
const next = "next/.next/standalone", modules = `${next}/sneaker-drop/next/node_modules`;
save("deploy", "Deploy folder in KB. images: the image library Next.js adds by itself. This store never uses it.", [
  { app: "blood", kb: kb("blood/dist"), imagesKB: 0 },
  { app: "next", kb: kb(next), imagesKB: kb(`${modules}/@img`) + kb(`${modules}/sharp`) },
]);
