import { join } from "node:path";
import type { NextConfig } from "next";

// The repo folder, because globals.css imports files from both shared folders.
const root = join(import.meta.dirname, "../..");

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Without these two, "next dev" writes an AGENTS.md here.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root },
  outputFileTracingRoot: root,
  outputFileTracingIncludes: { "/*": ["./data/*.sql"] },
  headers: async () => [
    // The stage shows both stores inside one page, so it is the one place allowed to frame them.
    { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self' http://127.0.0.1:4400" }] },
    ...["/fonts/:file", "/shoes/:file"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    })),
  ],
};

export default config;
