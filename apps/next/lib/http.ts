import "server-only";

export const problem = (status: number, error: string) => Response.json({ error }, { status });

/** False when the request was started by another site. */
export function isSameSite({ headers }: Request) {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = headers.get("origin");
  if (!origin) return site !== null;
  return URL.canParse(origin) && new URL(origin).host === headers.get("host");
}

/** The voter id from the cookie, or null if there is none we could have made. */
export const validVoter = (value: string | undefined) => (value && /^[0-9a-f]{32}$/.test(value) ? value : null);
