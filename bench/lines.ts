// Lines written by us. Blank lines and lines that are only a comment don't count. Generated and shared files don't count.
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { ROOT, save, sh } from "./lib.ts";

const SKIP = /package\.lock|package-lock\.json|\/vendor\/|\.gitignore|\.md$/;
const DEV = /^apps\/blood\/(dev\/|dev\.sh|wasm\/dev\/)/;
const CONFIG = /package\.blood$|workspace\.blood$|package\.json$|tsconfig\.json$|\.config\.(ts|mjs)$|\.sh$/;

const files = sh("git", ["-C", ROOT, "ls-files", "apps"]).split("\n").filter((f) => !SKIP.test(f));
const rows = files.map((file) => {
  const lines = readFileSync(`${ROOT}/${file}`, "utf8").split("\n").map((l) => l.trim());
  const code = lines.filter((l) => l && !/^(\/\/|#(?!!)|\/\*.*\*\/$|\/\*\*.*|\*)/.test(l));
  const group = DEV.test(file) ? "hot reload setup" : CONFIG.test(file) ? "config" : "app";
  return { app: file.split("/")[1], group, type: extname(file).slice(1), file, lines: code.length, characters: code.join("\n").length };
});
save("lines", "Lines of code per file, without blank lines and comments.", rows);
