import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { loadDrop } from "./db";
import { validShopper } from "./http";

/** The drop as this browser sees it, or the 404 page. Read once per request, for both the title and the page. */
export const getDrop = cache(async (slug: string) => {
  const shopper = validShopper((await cookies()).get("shopper")?.value);
  return loadDrop(slug, shopper) ?? notFound();
});
