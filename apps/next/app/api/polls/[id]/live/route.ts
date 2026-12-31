import { loadTally, parseId } from "@/lib/db";
import { problem } from "@/lib/http";
import { subscribe } from "@/lib/live";

export async function GET(request: Request, { params }: RouteContext<"/api/polls/[id]/live">) {
  const id = parseId((await params).id);
  const tally = id === null ? null : loadTally(id);
  if (!tally) return problem(404, "not_found");
  return new Response(subscribe(tally, request.signal), {
    // "no-transform" keeps Next.js from compressing the stream, which would hold events back.
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" },
  });
}
