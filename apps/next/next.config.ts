import { join } from "node:path";
import type { NextConfig } from "next";

// The repo folder, because globals.css imports shared/theme.css.
const root = join(import.meta.dirname, "../..");

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  agentRules: false, // or "next dev" writes an AGENTS.md here
  turbopack: { root },
  outputFileTracingRoot: root,
  outputFileTracingIncludes: { "/*": ["./data/*.sql"] },
  headers: async () => [
    { source: "/fonts/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};

export default config;
