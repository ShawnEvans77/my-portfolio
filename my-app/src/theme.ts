import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

const KEY = "theme";
const BAR_COLOR: Record<Theme, string> = { dark: "#0d0c0b", light: "#eeede9" };
const saved = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR_COLOR[theme]);
}

/** Follows the system setting until the visitor picks a mode. index.html sets the first value before paint. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === "light" ? "light" : "dark"));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      if (saved()) return;
      const next = mq.matches ? "light" : "dark";
      apply(next);
      setTheme(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /** Switches mode, with the new one opening as a circle from the button that was pressed. */
  const toggle = useCallback((button: HTMLElement) => {
    const next: Theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem(KEY, next); } catch { /* storage blocked: the choice lasts for this visit */ }
    const swap = () => {
      apply(next);
      flushSync(() => setTheme(next));
    };
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      swap();
      return;
    }
    const r = button.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(swap).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.65, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => { /* transition skipped: the mode has still changed */ });
  }, []);

  return { theme, toggle };
}
