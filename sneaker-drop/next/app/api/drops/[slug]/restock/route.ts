import { findDrop, restock } from "@/lib/db";
import { problem } from "@/lib/http";
import { markChanged } from "@/lib/live";

/** For the shop owner. Off unless the server was started with HUNDRED_KEY. */
export async function POST(request: Request, { params }: RouteContext<"/api/drops/[slug]/restock">) {
  const key = process.env.HUNDRED_KEY;
  const drop = findDrop((await params).slug);
  if (!key || !drop) return problem(404, "not_found");
  if (request.headers.get("authorization") !== `Bearer ${key}`) return problem(401, "unauthorized");
  restock(drop.id);
  markChanged(drop.id);
  return new Response(null, { status: 204 });
}
