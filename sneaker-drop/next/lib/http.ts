import "server-only";

export const problem = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** False when the request was started by another site. */
export function isSameSite({ headers }: Request) {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = headers.get("origin");
  if (!origin) return site !== null;
  return URL.canParse(origin) && new URL(origin).host === headers.get("host");
}

/** The shopper id from the cookie, or null if there is none we could have made. */
export const validShopper = (value: string | undefined) => (value && /^[0-9a-f]{32}$/.test(value) ? value : null);

/** A whole number from an address or a form, or null. */
export const parseNumber = (raw: unknown) => (typeof raw === "string" && /^\d{1,9}$/.test(raw) ? Number(raw) : null);
