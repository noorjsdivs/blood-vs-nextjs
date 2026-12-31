import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { parseId, saveVote } from "@/lib/db";
import { isSameSite, problem, validVoter } from "@/lib/http";
import { publish } from "@/lib/live";

const STATUS = { not_found: 404, closed: 409, bad_option: 422 };

export async function POST(request: NextRequest, { params }: RouteContext<"/api/polls/[id]/vote">) {
  if (!isSameSite(request)) return problem(403, "forbidden");
  const body = (await request.json().catch(() => null)) as { option?: unknown } | null;
  const option = body?.option;
  if (!Number.isSafeInteger(option)) return problem(400, "bad_request");
  const id = parseId((await params).id);
  if (id === null) return problem(404, "not_found");

  const known = validVoter(request.cookies.get("voter")?.value);
  const voter = known ?? randomBytes(16).toString("hex");
  const result = saveVote(id, option as number, voter);
  if ("error" in result) return problem(STATUS[result.error], result.error);

  if (result.changed) publish(result.tally);
  const response = Response.json(result.tally, { headers: { "Cache-Control": "no-store" } });
  if (!known) response.headers.set("Set-Cookie", `voter=${voter}; HttpOnly; Path=/; Max-Age=31536000; SameSite=Lax`);
  return response;
}
