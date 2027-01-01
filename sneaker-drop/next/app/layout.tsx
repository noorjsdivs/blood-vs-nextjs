import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ThemeButton } from "@/components/theme-button";
import "./globals.css";

export const metadata: Metadata = { title: { default: "Hundred", template: "%s | Hundred" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// Runs before the first paint. Reading the cookie here and not on the server keeps /about static.
const THEME_SCRIPT = `{let t=document.cookie.match(/(?:^|; )theme=(dark|light)(?:;|$)/);if(t)document.documentElement.dataset.theme=t[1]}`;

const LINK = "inline-flex min-h-tap items-center font-medium underline-offset-4 hover:underline";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-narrow.woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-text focus:px-4 focus:py-3 focus:text-page"
        >
          Skip to content
        </a>
        <div>
          <header className="flex w-full items-center gap-5 px-gutter md:gap-8 md:py-2">
            <Link href="/" className="mr-auto inline-flex min-h-tap items-center font-display text-title font-bold tracking-tight">
              Hundred
            </Link>
            <nav aria-label="Main" className="flex items-center gap-5 md:gap-8">
              <Link href="/" className={LINK}>
                Drops
              </Link>
              <Link href="/about" className={LINK}>
                How it works
              </Link>
            </nav>
            <ThemeButton />
          </header>
          {children}
          <footer className="flex flex-wrap items-center justify-between gap-x-8 border-t border-rule px-gutter py-2 text-sm text-muted">
            <p className="py-2">Hundred is a demo. No payment is taken and nothing ships.</p>
            <Link href="/about" className="inline-flex min-h-tap items-center font-medium text-text underline-offset-4 hover:underline">
              How a drop works
            </Link>
          </footer>
        </div>
      </body>
    </html>
  );
}
