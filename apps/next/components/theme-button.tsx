"use client";

import type { MouseEvent } from "react";

const THEMES = [
  {
    value: "light",
    label: "Use light theme",
    className: "hidden size-tap items-center justify-center rounded-control hover:bg-hover dark:inline-flex",
    path: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4",
  },
  {
    value: "dark",
    label: "Use dark theme",
    className: "inline-flex size-tap items-center justify-center rounded-control hover:bg-hover dark:hidden",
    path: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  },
];

/** CSS shows the button that fits the current theme, so the server never needs to know it. */
export function ThemeButton() {
  function choose(event: MouseEvent<HTMLButtonElement>, theme: string) {
    document.documentElement.dataset.theme = theme;
    document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const { nextElementSibling, previousElementSibling } = event.currentTarget;
    ((nextElementSibling ?? previousElementSibling) as HTMLElement).focus();
  }

  return (
    <div className="-mr-3 flex">
      {THEMES.map(({ value, label, className, path }) => (
        <button key={value} type="button" aria-label={label} className={className} onClick={(e) => choose(e, value)}>
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={path} />
          </svg>
        </button>
      ))}
    </div>
  );
}
