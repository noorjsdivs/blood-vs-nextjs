import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { buyPair } from "@/lib/db";
import { isSameSite, parseNumber, problem, validShopper } from "@/lib/http";
import { markChanged } from "@/lib/live";
import { dropPath, pairPath } from "@/lib/stock";

// A plain form post and not a Server Action, so it works the same with and without JavaScript in both stores.
export async function POST(request: NextRequest, { params }: RouteContext<"/api/drops/[slug]/buy">) {
  if (!isSameSite(request)) return problem(403, "forbidden");
  const { slug } = await params;
  const form = await request.formData().catch(() => null);
  const size = parseNumber(form?.get("size"));
  const known = validShopper(request.cookies.get("shopper")?.value);
  const shopper = known ?? randomBytes(16).toString("hex");

  const result = buyPair(slug, size, shopper);
  let next: string;
  if ("pair" in result) next = pairPath(slug, result.pair);
  else if (result.error === "too_late") next = `${dropPath(slug)}?late=${size}`;
  else if (result.error === "not_open") next = dropPath(slug);
  else if (result.error === "bad_size") return problem(400, "bad_size");
  else return problem(404, "not_found");

  if ("pair" in result && result.isNew) markChanged(result.id);
  const headers = new Headers({ Location: next, "Cache-Control": "no-store" });
  if (!known) headers.set("Set-Cookie", `shopper=${shopper}; HttpOnly; Path=/; Max-Age=31536000; SameSite=Lax`);
  return new Response(null, { status: 303, headers });
}
