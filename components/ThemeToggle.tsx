"use client";

import { MoonIcon, SunIcon } from "./BrandIcons";

/**
 * No state: the two labels are both in the DOM and CSS picks the right one from
 * `html[data-theme]`, which the inline boot script sets before first paint. That
 * keeps the server HTML and the client identical (no hydration mismatch, no
 * setState-in-effect) and the toggle still works with JS disabled after load.
 */
export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("aff-theme", next);
    } catch {
      /* private mode */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="toggle label-sm"
      aria-label="Switch between light and dark mode"
      title="Light / dark"
    >
      <span className="theme-when-dark inline-flex items-center gap-2">
        <SunIcon size={12} />
        <span className="hidden sm:inline">LIGHT</span>
      </span>
      <span className="theme-when-light inline-flex items-center gap-2">
        <MoonIcon size={12} />
        <span className="hidden sm:inline">DARK</span>
      </span>
    </button>
  );
}
