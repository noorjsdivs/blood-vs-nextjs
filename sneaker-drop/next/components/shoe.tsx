import type { Drop } from "@/lib/db";

/** Whole class names, so Tailwind finds them. */
export const BACKDROP: Record<string, string> = {
  switchback: "bg-switchback",
  paperboy: "bg-paperboy",
  nightbus: "bg-nightbus",
  lowtide: "bg-lowtide",
};

// A plain <img>: the shoes are small SVG drawings, which next/image passes through unchanged.
export function Shoe({ drop, className, first = false }: { drop: Drop; className: string; first?: boolean }) {
  return <img src={`/shoes/${drop.slug}.svg`} alt={drop.alt} width={660} height={330} fetchPriority={first ? "high" : undefined} className={className} />;
}
