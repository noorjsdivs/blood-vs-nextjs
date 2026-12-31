import Link from "next/link";

/** A link that looks like the main button. */
export function MainLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-tap items-center justify-center rounded-control bg-lime px-6 text-lg font-semibold text-ink hover:bg-lime-press"
    >
      {children}
    </Link>
  );
}
