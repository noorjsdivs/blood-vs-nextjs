import { findDrop } from "@/lib/db";
import { problem } from "@/lib/http";
import { watchStock } from "@/lib/live";

export async function GET(request: Request, { params }: RouteContext<"/api/drops/[slug]/live">) {
  const drop = findDrop((await params).slug);
  if (!drop) return problem(404, "not_found");
  return new Response(watchStock(drop.id, request.signal), {
    // "no-transform" keeps Next.js from compressing the stream, which would hold events back.
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" },
  });
}
