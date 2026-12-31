import { savePoll } from "@/lib/db";
import { isSameSite, problem } from "@/lib/http";
import { type NewPoll, clean, validate } from "@/lib/validate";

const isNewPoll = (v: unknown): v is NewPoll => {
  const poll = v as Partial<NewPoll> | null;
  return typeof poll?.question === "string" && Array.isArray(poll.options) && poll.options.every((o) => typeof o === "string");
};

export async function POST(request: Request) {
  if (!isSameSite(request)) return problem(403, "forbidden");
  const body: unknown = await request.json().catch(() => null);
  if (!isNewPoll(body)) return problem(400, "bad_request");
  const errors = validate(body);
  if (errors.length) return Response.json({ errors }, { status: 422 });
  return Response.json({ id: savePoll(clean(body)) }, { status: 201 });
}
